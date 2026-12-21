# Phase 8G — Android widget picker previews

## Objective

Give all six isolated Glance providers distinct, localized names, concise descriptions and representative picker previews. Preserve provider identities and existing widget behavior.

## Plan

1. Add English and Arabic picker resources and provider descriptions.
2. Render deterministic sample compositions using the existing Glance specimen. Supply localized legacy images and scalable preview layouts.
3. Publish generated previews on Android 15+ when an activity resumes and when the system locale changes, with a persisted version/locale receipt and a delayed retry on rate limiting.
4. Verify resources, generated preview publication and actual sample rendering on an isolated emulator. Record evidence and remaining device checks.

## Boundaries

No production provider migration, new permissions, personal data in previews, reviewed-content changes, or release integration. Existing placed widgets and configuration remain unchanged. Phase 8H and physical launcher acceptance remain separate.

The generated previews use real Glance text and representative supported sizes. Android 12–14 use a scalable image layout and older hosts use localized packaged images rendered from the same specimens. Launchers control the final preview bounds.
