# Project architecture rules

- Keep scheduled follow-up processing in a shared server-only module, called by both an authenticated user action and the managed public scheduling route, so manual checks and hourly runs follow identical eligibility and safety rules.
- Persist follow-up send progress and the single-flight lease in Lovable Cloud tables, because scheduled Workers are stateless and generation must not be duplicated across overlapping runs.
