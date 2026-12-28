
export function validateLLPIN(input) {
  const llpin = input.trim().toUpperCase().replace("-", "");

  const valid = /^[A-Z]{3}\d{4}$/.test(llpin);

  return {
    number: input.trim().toUpperCase(),
    type: "LLPIN",
    valid,
    status: valid ? "Valid format" : "Invalid format",
    entityType: "Limited Liability Partnership",
    errors: valid
      ? []
      : [
          "LLPIN must contain three letters followed by four digits. Example: AAA-1234."
        ],
    warnings: [],
    details: valid
      ? "State, incorporation year and listing status are not encoded in the LLPIN."
      : null
  };
}
