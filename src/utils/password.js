// Password policy helpers for Excellium.
// Enforces a strong password before submission.

export const PASSWORD_MIN_LENGTH = 8;

export const passwordRules = [
    { id: "length", label: `At least ${PASSWORD_MIN_LENGTH} characters`, test: (p) => p.length >= PASSWORD_MIN_LENGTH },
    { id: "uppercase", label: "At least one uppercase letter", test: (p) => /[A-Z]/.test(p) },
    { id: "lowercase", label: "At least one lowercase letter", test: (p) => /[a-z]/.test(p) },
    { id: "number", label: "At least one number", test: (p) => /\d/.test(p) },
    { id: "special", label: "At least one special character", test: (p) => /[^A-Za-z0-9]/.test(p) },
];

export function validatePassword(password) {
    const failures = passwordRules.filter((r) => !r.test(password)).map((r) => r.label);
    return { valid: failures.length === 0, failures };
}

export function passwordStrength(password) {
    const passed = passwordRules.filter((r) => r.test(password)).length;
    if (passed <= 1) return "weak";
    if (passed <= 3) return "fair";
    if (passed === 4) return "good";
    return "strong";
}