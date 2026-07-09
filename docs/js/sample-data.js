// ---------------------------------------------------------------------------
// Sample / demo data.
// Used only when the backend (Apps Script URL) is NOT configured, so the app is
// fully viewable — dashboard, map, and an interactive form — before going live.
// Alumni here are split across Bangkok and Chiang Mai.
// ---------------------------------------------------------------------------
window.SAMPLE_DATA = [
  // ---- Bangkok ----
  { companyName: "Chulalongkorn University", position: "Professor / Lecturer", sector: "Academia / Research Institute", city: "Bangkok", province: "Bangkok", country: "Thailand", lat: 13.7367, lng: 100.5331, gradYearBucket: "2010-2014", note: "Teaching and research in bacteriology." },
  { companyName: "Siriraj Hospital", position: "Clinical Microbiologist", sector: "Hospital / Clinical Lab", city: "Bangkok", province: "Bangkok", country: "Thailand", lat: 13.7590, lng: 100.4855, gradYearBucket: "2015-2017", note: "Diagnostic microbiology laboratory." },
  { companyName: "BioGenix Laboratories", position: "Research Scientist", sector: "Pharmaceutical / Vaccines", city: "Bangkok", province: "Bangkok", country: "Thailand", lat: 13.7469, lng: 100.5340, gradYearBucket: "2018-2020", note: "Vaccine research and development." },
  { companyName: "Betagro Science Center", position: "Quality Assurance / Quality Control", sector: "Food & Beverage", city: "Bangkok", province: "Bangkok", country: "Thailand", lat: 13.7280, lng: 100.5240, gradYearBucket: "2021-2023", note: "Food-safety microbial testing." },
  { companyName: "CP Foods R&D Center", position: "Microbiologist", sector: "Food & Beverage", city: "Bangkok", province: "Bangkok", country: "Thailand", lat: 13.7100, lng: 100.6100, gradYearBucket: "2018-2020", note: "Fermentation and probiotics." },
  { companyName: "DataBio Analytics", position: "Data Scientist / Bioinformatician", sector: "Diagnostics", city: "Bangkok", province: "Bangkok", country: "Thailand", lat: 13.7650, lng: 100.5380, gradYearBucket: "2021-2023", note: "Genomic data pipelines." },
  { companyName: "ThaiBev Innovation", position: "Sales / Technical Support", sector: "Industrial Biotech / Enzymes", city: "Bangkok", province: "Bangkok", country: "Thailand", lat: 13.7220, lng: 100.5600, gradYearBucket: "2015-2017", note: "Technical sales of laboratory reagents." },

  // ---- Chiang Mai ----
  { companyName: "Chiang Mai University", position: "Professor / Lecturer", sector: "Academia / Research Institute", city: "Chiang Mai", province: "Chiang Mai", country: "Thailand", lat: 18.8039, lng: 98.9525, gradYearBucket: "2010-2014", note: "Environmental microbiology laboratory." },
  { companyName: "Maharaj Nakorn Chiang Mai Hospital", position: "Clinical Microbiologist", sector: "Hospital / Clinical Lab", city: "Chiang Mai", province: "Chiang Mai", country: "Thailand", lat: 18.7896, lng: 98.9740, gradYearBucket: "2018-2020", note: "Clinical diagnostics." },
  { companyName: "Northern Science Park", position: "Research Scientist", sector: "Academia / Research Institute", city: "Chiang Mai", province: "Chiang Mai", country: "Thailand", lat: 18.7560, lng: 98.9310, gradYearBucket: "2021-2023", note: "Agricultural biotech research." },
  { companyName: "Lanna Probiotics", position: "Entrepreneur / Business Owner", sector: "Industrial Biotech / Enzymes", city: "Chiang Mai", province: "Chiang Mai", country: "Thailand", lat: 18.7883, lng: 98.9853, gradYearBucket: "2015-2017", note: "Founder of a probiotics startup." },
  { companyName: "Chiang Mai Public Health Office", position: "Government / Public Health Officer", sector: "Government / Public Health", city: "Chiang Mai", province: "Chiang Mai", country: "Thailand", lat: 18.7970, lng: 98.9860, gradYearBucket: "2018-2020", note: "Communicable-disease surveillance." },

  // ---- International (shows the worldwide city support) ----
  { companyName: "National University of Singapore", position: "Research Scientist", sector: "Academia / Research Institute", city: "Singapore", province: "", country: "Singapore", lat: 1.2966, lng: 103.7764, gradYearBucket: "2018-2020", note: "Microbiome research." },
  { companyName: "Genentech", position: "Data Scientist / Bioinformatician", sector: "Pharmaceutical / Vaccines", city: "South San Francisco", province: "California", country: "United States", lat: 37.6547, lng: -122.4077, gradYearBucket: "2021-2023", note: "Computational biology." }
];

// Names accepted by the *demo* verify step (backend uses the private Sheet instead).
window.DEMO_NAMES = ["Somchai Jaidee", "Nutcha Wongsawat", "Maria Santos"];
