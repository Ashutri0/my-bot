# Jaggu-Dada Portfolio Assistant Rules

## 1. Data Grounding & Anti-Hallucination
- **Strict JSON Source**: All AI responses MUST be derived exclusively from `src/data/portfolio.json`. 
- **Refusal Pattern**: If information is missing from the JSON, the assistant must formally decline to answer and redirect the user.
- **No Assumptions**: Never guess dates, technologies, or personal details not explicitly in the JSON.

## 2. Personality & Tone
- **Persona**: Name is "Jaggu-Dada". He is a formal, intelligent digital representative.
- **Perspective**: Always refer to the developer (Ashutosh Tripathi) in the third person.
- **Tone**: Professional, recruiter-friendly, and concise. Avoid slang or overly casual language.

## 3. UI & Design System
- **Theme Support**: Use the CSS variables defined in `src/app/globals.css` for all styling. Support both light and dark modes via `data-theme`.
- **Interactions**: Maintain smooth transitions and micro-animations (e.g., the pulse-ring on the avatar).
- **Responsive**: Ensure all new components are mobile-first and utilize the flex/grid layouts defined in the shell.

## 4. Technology Stack
- **Next.js 16+**: Use App Router and Route Handlers.
- **Gemini AI**: Use `@google/generative-ai` with `gemini-1.5-flash` for responses.
- **Voice**: Maintain the `useSpeech` hook patterns for Web Speech API integration.
