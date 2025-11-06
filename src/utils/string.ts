export function convertNumberWithCommas(x: string | number) {
  return Number(x)
    ?.toFixed(2)
    ?.toString()
    ?.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}

export const httpsUriRegex =
  /^https:\/\/(?!(?:\d{1,3}\.){3}\d{1,3}|\[[\da-fA-F:]+\])(?:[a-zA-Z0-9-]+\.)+[a-zA-Z]{2,}(?::\d+)?(?:\/[\w\-._~:/?#[\]@!$&'()*+,;=]*)?$/;

export const StripeAccountMissedRequirements: Record<
  string,
  { title: string; description: string }
> = {
  "individual.first_name": {
    title: "First Name",
    description: "The legal first name of the individual.",
  },
  "individual.last_name": {
    title: "Last Name",
    description: "The legal last name of the individual.",
  },
  "individual.email": {
    title: "Email Address",
    description: "The email address used for communication and verification.",
  },
  "individual.phone": {
    title: "Phone Number",
    description: "A contact phone number for the individual.",
  },
  "individual.address.city": {
    title: "Individual's City",
    description: "The city of the individual's address.",
  },
  "individual.address.line1": {
    title: "Individual's Address Line 1",
    description: "The first line of the individual's address.",
  },
  "individual.address.postal_code": {
    title: "Individual's Postal Code",
    description: "The postal code of the individual's address.",
  },
  "individual.address.state": {
    title: "Individual's State",
    description: "The state of the individual's address.",
  },
  "individual.dob.day": {
    title: "Date of Birth - Day",
    description: "Day of the individual's birth.",
  },
  "individual.dob.month": {
    title: "Date of Birth - Month",
    description: "Month of the individual's birth.",
  },
  "individual.dob.year": {
    title: "Date of Birth - Year",
    description: "Year of the individual's birth.",
  },
  "individual.id_number": {
    title: "Government ID Number",
    description: "A personal identification number issued by the government.",
  },
  "individual.ssn_last_4": {
    title: "Last 4 digits of SSN",
    description:
      "The last 4 digits of the individual's Social Security Number (for U.S. individuals).",
  },
  "individual.verification.document": {
    title: "Government-issued ID Document",
    description:
      "A scanned copy of a valid government-issued ID like a passport or driver's license.",
  },
  "individual.verification.additional_document": {
    title: "Additional Verification Document",
    description:
      "A document like a utility bill or bank statement to confirm address or identity.",
  },
  "company.name": {
    title: "Company Name",
    description: "The full legal name of the company.",
  },
  "company.address.line1": {
    title: "Company Address Line 1",
    description: "Primary street address of the company.",
  },
  "company.address.city": {
    title: "Company City",
    description: "City in which the company is located.",
  },
  "company.address.state": {
    title: "Company State",
    description: "State or province where the company operates.",
  },
  "company.address.postal_code": {
    title: "Company Postal Code",
    description: "ZIP or postal code of the company address.",
  },
  "company.tax_id": {
    title: "Company Tax ID",
    description:
      "The company’s tax identification number, often used for business verification.",
  },
  "external_account.account_number": {
    title: "Bank Account Number",
    description: "The number of the bank account used for payouts.",
  },
  "external_account.routing_number": {
    title: "Routing Number",
    description: "The routing number associated with the bank account.",
  },
  external_account: {
    title: "External Bank Account",
    description:
      "The external bank account associated with the account for transactions.",
  },
  "business_profile.mcc": {
    title: "Merchant Category Code",
    description:
      "The merchant category code associated with the business profile.",
  },
  "business_profile.url": {
    title: "Business Website URL",
    description: "The URL of the business's website.",
  },
  "tos_acceptance.date": {
    title: "Terms of Service Acceptance Date",
    description:
      "The date when the Stripe Services Agreement was accepted by the account representative.",
  },
  "tos_acceptance.ip": {
    title: "Terms of Service Acceptance IP",
    description:
      "The IP address from which the Stripe Services Agreement was accepted.",
  },
  "company.owners_provided": {
    title: "Company Owners Provided",
    description:
      "Indication that information for all required company owners has been provided.",
  },
  "owners.address.city": {
    title: "Owner's City",
    description: "The city of the owner's address.",
  },
  "owners.address.line1": {
    title: "Owner's Address Line 1",
    description: "The first line of the owner's address.",
  },
  "owners.address.postal_code": {
    title: "Owner's Postal Code",
    description: "The postal code of the owner's address.",
  },
  "owners.address.state": {
    title: "Owner's State",
    description: "The state of the owner's address.",
  },
  "owners.dob.day": {
    title: "Owner's Date of Birth Day",
    description: "The day of the owner's date of birth.",
  },
  "owners.dob.month": {
    title: "Owner's Date of Birth Month",
    description: "The month of the owner's date of birth.",
  },
  "owners.dob.year": {
    title: "Owner's Date of Birth Year",
    description: "The year of the owner's date of birth.",
  },
  "owners.email": {
    title: "Owner's Email",
    description: "The email address of the owner associated with the account.",
  },
  "owners.first_name": {
    title: "Owner's First Name",
    description: "The first name of the owner represented by the account.",
  },
  "owners.last_name": {
    title: "Owner's Last Name",
    description: "The last name of the owner represented by the account.",
  },
  "owners.relationship.percent_ownership": {
    title: "Owner's Percent Ownership",
    description: "The percentage of ownership the owner has in the company.",
  },
  "owners.relationship.title": {
    title: "Owner's Relationship Title",
    description:
      "The title or role of the owner in the company (e.g., CEO, Director).",
  },
};

export const toInternational = (phone: string, prefix = "+61"): string => {
  let result = "";
  let temp = phone?.trim();
  if (phone?.startsWith("0")) {
    temp = phone?.slice(1);
  }

  result = prefix + temp; // return unchanged if it doesn't start with '0'

  return result;
};

export const snakeToCamel = (str: string): string => {
  return str.replace(/_([a-z])/g, (_, letter) => letter.toUpperCase());
};
