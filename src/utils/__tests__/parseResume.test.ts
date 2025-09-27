import { parseResumeText } from './parseResume'

test('parseResumeText extracts email and phone', () => {
  const text = "John Doe\njohn@example.com\n+1 555-123-4567\nExperience: 5 years"
  const out = parseResumeText(text)
  expect(out.email).toBe('john@example.com')
  expect(out.phone).toContain('555')
  expect(out.name).toBe('John Doe')
})
