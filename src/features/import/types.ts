export type ExtractedItem = {
  text: string;
  confidence: number;
};

export type ExtractedCv = {
  basicInfo: {
    phone: ExtractedItem;
    location: ExtractedItem;
    role: ExtractedItem;
  };
  experience: ExtractedItem[];
  education: ExtractedItem[];
  skills: ExtractedItem[];
  facts: ExtractedItem[];
};
