
import stateCodes from "./stateCodes";
import companyTypes from "./companyTypes";

export function validateCIN(input) {
  const cin = input.trim().toUpperCase();

  const errors = [];
  const warnings = [];

  if (cin.length !== 21) {
    errors.push(
      `CIN must contain exactly 21 characters. You entered ${cin.length}.`
    );
    return {
      identifier: cin,
      type: "CIN",
      valid: false,
      errors,
      warnings,
    };
  }

  if (!/^[A-Z0-9]+$/.test(cin)) {
    errors.push("CIN must contain only letters and numbers.");
  }

  const listingStatus = cin[0];
  const industryCode = cin.slice(1, 6);
  const stateCode = cin.slice(6, 8);
  const year = cin.slice(8, 12);
  const companyCode = cin.slice(12, 15);
  const registrationNumber = cin.slice(15, 21);

  if (!["L", "U"].includes(listingStatus)) {
    errors.push("The first character must be L or U.");
  }

  if (!/^\d{5}$/.test(industryCode)) {
    errors.push("The industry code must contain 5 digits.");
  }

  if (!stateCodes[stateCode]) {
    errors.push(`Unrecognised state code: ${stateCode}.`);
  }

  const currentYear = new Date().getFullYear();

  if (!/^\d{4}$/.test(year)) {
    errors.push("The incorporation year must contain 4 digits.");
  } else if (Number(year) < 1857 || Number(year) > currentYear) {
    errors.push("The incorporation year is outside the accepted range.");
  }

  if (!/^\d{6}$/.test(registrationNumber)) {
    errors.push("The ROC registration number must contain 6 digits.");
  }

  const companyType = companyTypes[companyCode];

  if (!companyType) {
    warnings.push(
      `Company type code "${companyCode}" is not in the current lookup table.`
    );
  }

  return {
    identifier: cin,
    type: "CIN",
    valid: errors.length === 0,
    errors,
    warnings,
    details: {
      listingStatus:
        listingStatus === "L"
          ? "Listed"
          : listingStatus === "U"
          ? "Unlisted"
          : "Unknown",
      industryCode,
      state: stateCodes[stateCode] || "Unknown",
      incorporationYear: /^\d{4}$/.test(year) ? year : "Unknown",
      companyType: companyType || "Unknown",
      companyCode,
      registrationNumber,
    },
  };
}
