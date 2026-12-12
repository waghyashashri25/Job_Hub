package com.example.backend.model;

import lombok.Getter;

/**
 * Enum defining all supported job platforms
 * Includes both API-based and non-API platforms
 */
@Getter
public enum Platform {
  // API-Based Platforms (return actual jobs)
  ADZUNA("Adzuna", "https://www.adzuna.com", true, "Global job aggregator"),
  JSEARCH("JSearch", "https://rapidapi.com", true, "Comprehensive job API"),
  REMOTIVE("Remotive", "https://remotive.io/", true, "Remote job API"),
  
  // Non-API Platforms (redirect to search)
  LINKEDIN("LinkedIn", "https://www.linkedin.com/jobs/search", false, "Professional network with millions of jobs"),
  INDEED("Indeed", "https://www.indeed.com/jobs", false, "World's largest job search engine"),
  NAUKRI("Naukri", "https://www.naukri.com/jobs", false, "India's leading job portal"),
  FOUNDIT("Foundit", "https://www.foundit.com/jobs", false, "Formerly Monster India"),
  SHINE("Shine", "https://www.shine.com/jobs", false, "India's job destination"),
  APNA("Apna", "https://apna.co/jobs", false, "India's community-driven platform"),
  GLASSDOOR("Glassdoor", "https://www.glassdoor.com/Job/jobs.htm", false, "Companies, salaries & interviews"),
  MONSTER("Monster", "https://www.monster.com/jobs/search", false, "Global job search platform"),
  TIMESJOBS("TimesJobs", "https://www.timesjobs.com/jobs", false, "Times' job portal"),
  WELLFOUND("Wellfound", "https://wellfound.com/jobs", false, "Startup jobs & talent"),
  INTERNSHALA("Internshala", "https://internshala.com", false, "Internships and entry-level jobs"),
  UNSTOP("Unstop", "https://unstop.com", false, "Competitions and entry-level talent");

  private final String displayName;
  private final String baseUrl;
  private final boolean isApiPlatform;
  private final String description;

  Platform(String displayName, String baseUrl, boolean isApiPlatform, String description) {
    this.displayName = displayName;
    this.baseUrl = baseUrl;
    this.isApiPlatform = isApiPlatform;
    this.description = description;
  }

  /**
   * Get all non-API platforms for redirect links
   */
  public static Platform[] getNonApiPlatforms() {
    return new Platform[]{
      LINKEDIN, INDEED, NAUKRI, FOUNDIT, SHINE, APNA,
      GLASSDOOR, MONSTER, TIMESJOBS, WELLFOUND, INTERNSHALA, UNSTOP
    };
  }

  /**
   * Get all API platforms
   */
  public static Platform[] getApiPlatforms() {
    return new Platform[]{
      ADZUNA, JSEARCH, REMOTIVE
    };
  }
}
