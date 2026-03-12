import type { AuthUser } from "@beehouse/contracts";

export function getPostAuthRoute(userType: AuthUser["userType"]) {
  switch (userType) {
    case "TALENT":
      return "/talent/onboarding";
    case "COMPANY":
      return "/company/new";
    case "PLATFORM_ADMIN":
      return "/admin";
    default:
      return "/";
  }
}

export function getUserTypeCopy(userType: "TALENT" | "COMPANY") {
  if (userType === "TALENT") {
    return {
      label: "Talent",
      heading: "For models, photographers, stylists, and creative freelancers",
      description: "Build a profile, show your portfolio, and apply to jobs with one account.",
      googleCta: "Continue with Google as talent",
    };
  }

  return {
    label: "Company",
    heading: "For brands, agencies, studios, and casting teams",
    description: "Create a company workspace, post jobs, and manage the applicant pipeline.",
    googleCta: "Continue with Google as a company",
  };
}
