#!/usr/bin/env python3
"""edu-gen.yml helper (Class 1-8): downloads the NCERT chapter PDFs of one class/subject and writes {chapter_no: text} JSON,
so the AI pipeline teaches what the chapter really contains. The text is only sent to /api/edu-gen as context; it is never stored
or shown in the app. Usage: python3 kid_src.py 3 hin > src.json   (needs SSL_CERT_FILE with NCERT's intermediate certificate)"""
import sys, os, json, subprocess, time
from concurrent.futures import ThreadPoolExecutor
PDF = '/tmp/k_%d.pdf' % os.getpid()
cls, sub = sys.argv[1], sys.argv[2]
# book codes in chapter order; ('u', code, [lessons per unit]) = one PDF per unit holding several lessons
BOOK = {'1/hin': ['ahsr1'], '2/maths': ['bejm1'], '2/hin': ['bhsr1'],
  '3/maths': ['cemm1'], '3/evs': ['ceev1'], '3/eng': ['cesa1'], '3/hin': ['chve1'],
  '4/maths': ['demm1'], '4/evs': ['deev1'], '4/eng': ['desa1'], '4/hin': ['dhve1'],
  '5/evs': ['eeev1'], '5/eng': ['eesa1'], '5/hin': ['ehve1'],
  '6/maths': ['fegp1'], '6/sci': ['fecu1'], '6/hin': ['fhml1'], '6/skt': ['fsde1'], '6/eng': [('u', 'fepr1', [3, 3, 3, 3, 4])],
  '7/maths': ['gegp1', 'gegp2'], '7/sci': ['gecu1'], '7/hin': ['ghml1'], '7/skt': ['gsde1'], '7/eng': [('u', 'gepr1', [3, 3, 3, 3, 3])],
  '8/maths': ['hegp1', 'hegp2'], '8/sci': ['hecu1'], '8/hin': ['hhml1'], '8/skt': ['hsde1'], '8/eng': [('u', 'hepr1', [3, 3, 3, 3, 3])]}
NCH = {'7/maths': [8, 7], '8/maths': [7, 7]}
def text(code, i):
    u = 'https://ncert.nic.in/textbook/pdf/%s%02d.pdf' % (code, i)
    # NCERT's server is slow and cuts big PDFs: curl resumes the partial file (-C -) until it is complete
    try: os.remove(PDF)
    except OSError: pass
    for k in range(8):
        r = subprocess.run(['curl', '-sS', '-L', '-C', '-', '--max-time', '600', '-A', 'Mozilla/5.0 Chrome/126'] + (['--cacert', os.environ['SSL_CERT_FILE']] if os.environ.get('SSL_CERT_FILE') else []) + ['-o', PDF, u], capture_output=True, text=True)
        if r.returncode == 0: return subprocess.run(['pdftotext', PDF, '-'], capture_output=True, text=True).stdout
        print('retry', u, r.returncode, r.stderr.strip()[:120], file=sys.stderr); time.sleep(5)
    return ''
def squeeze(t, n=16000):
    t = '\n'.join(l.strip() for l in t.split('\n') if l.strip() and 'Reprint' not in l and '.indd' not in l)
    return t[:n]
SYL = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'syllabus.json')))
TOT = len(SYL[cls][sub])
out, ci = {}, 1
for j, b in enumerate(BOOK[cls + '/' + sub]):
    if isinstance(b, tuple):
        for u, n in enumerate(b[2], 1):
            t = squeeze(text(b[1], u), 30000)
            for k in range(n): out[ci] = '[This unit PDF holds %d lessons; teach lesson %d of the unit]\n' % (n, k + 1) + t[:15500]; ci += 1
    else:
        n = NCH[cls + '/' + sub][j] if cls + '/' + sub in NCH else TOT
        for i in range(1, n + 1):
            t = text(b, i)
            if t.strip(): out[ci] = squeeze(t)
            ci += 1
print('chapters with text:', len(out), file=sys.stderr)
json.dump(out, sys.stdout, ensure_ascii=False)
