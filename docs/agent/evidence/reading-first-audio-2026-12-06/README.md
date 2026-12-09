# Reading-first expanded Mushaf — 6 December 2026

Actual current-app Chromium captures from the local preview at `http://127.0.0.1:5173/#/quran/562`. The stable audio fixture supplies media state; source text, fonts and layout come from the application. Capture waits for the source QCF font and fitting frames. No compositing or edited religious text.

- [Arabic phone, 390×844](phone-ar.png)
- [English phone, 390×844](phone-en.png)
- [Arabic desktop, 1440×1000](desktop-ar.png)
- [Measured geometry](measurements.json)

All three captures: header 53.5px; three expanded transport controls; no bottom page arrow row or folio. Phone reading viewport 667px and paper 658.5px; desktop 807px and 798.5px. The remaining approximately 8px is the existing fitter allowance. Existing source-owned surah headings and canonical slots remain intact.

Play/seek center discrepancy is 0px in these captures. Rewind/forward have equal 55px gaps from Play/Pause. Automated cross-browser checks additionally exercise geometry, full page use, page selection through options and preserved playback. These screenshots do not establish physical assistive-technology or exact-recording timing acceptance.

No commit, push or deployment. See the [phase report](../../reports/READING_FIRST_AUDIO_LOCAL_2026_12_06_REPORT.md).
