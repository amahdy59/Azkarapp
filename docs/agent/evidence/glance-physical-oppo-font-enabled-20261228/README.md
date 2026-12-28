# Glance font-enabled physical evidence — Oppo CPH2663

- Language and picker checks passed with 4 tests.
- Font-family device test passed for System, IBM Plex, Noto Sans Arabic, Cairo, and Classic serif controls.
- The outside-app RemoteViews matrix passed 412 cases with zero findings on retry.
- The first matrix attempt stopped on a transient Glance composition NPE and was rerun cleanly.

The matrix exercises the rendered RemoteViews surface received by a launcher, across both languages, six text scales, eight themes, minimal mode, night mode, and recovery scenes.
