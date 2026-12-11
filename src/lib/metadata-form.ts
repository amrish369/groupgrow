export type MetadataFormFields = {
  name: string;
  description: string;
  language: string;
  logoUrl: string;
};

export type PublicMetadataFields = {
  name?: string;
  description?: string;
  language?: string;
  imageUrl?: string;
};

export function populateMetadataFields(
  current: MetadataFormFields,
  metadata: PublicMetadataFields,
): MetadataFormFields {
  return {
    name: metadata.name || current.name,
    description: metadata.description || current.description,
    language: metadata.language || current.language,
    logoUrl: metadata.imageUrl || current.logoUrl,
  };
}
