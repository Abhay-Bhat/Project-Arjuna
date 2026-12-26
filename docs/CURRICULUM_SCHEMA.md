# Curriculum v1
The authoritative input is PRODUCT_REQUIREMENTS.md. Run python data/build.py from the repository root to generate three script-compatible JSON data files. This lets the static pages load from a project subdirectory without a bundler. Run node tests/seed.cjs --report after generation.

- curriculum.js contains domain id, name, logo, primary month (0 for flexible), priority and modules. Module id, title, commands and topics nest under the domain. Each topic has an immutable key, title, minutes and one initial learning objective. Topic keys combine the module code and ten hexadecimal characters from the original title digest. Preserve existing codes and titles across regeneration or supply a migration before renaming. Learner aliases do not affect the ID.
- syllabus.js contains 12 ordered month records with hours, ordered groups, suggested local study dates and representative domain ID. Labs have stable LAB codes, titles and domain references.
- alignment.js contains certification ID, objective group title, module/lab ID array and source notes. See CERTIFICATION_MAPPING.md.
- User-created topics use UUID keys with a parent module ID. Stored topic records override the seed by key. New content must pass the validator and browser suite before release.

Topic estimates start at 15 minutes or 30 minutes for script collections and assessment modules. They are editable planning defaults. The complete reference estimate is independent of the 242-hour active schedule.
