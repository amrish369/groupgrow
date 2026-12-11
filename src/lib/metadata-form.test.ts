import { describe, expect, it } from "vitest";
import { populateMetadataFields } from "./metadata-form";

describe("metadata form population", () => {
  it("populates only fields present in the public API response", () => {
    expect(populateMetadataFields(
      { name: "", description: "", language: "", logoUrl: "" },
      {
        name: "Netfilx Films & Tv Series",
        description: "💥 Send your film name...📽 We can find it...🤝",
        imageUrl: "https://cdn5.telesco.pe/file/channel.jpg",
      },
    )).toEqual({
      name: "Netfilx Films & Tv Series",
      description: "💥 Send your film name...📽 We can find it...🤝",
      language: "",
      logoUrl: "https://cdn5.telesco.pe/file/channel.jpg",
    });
  });

  it("uses a language only when the API provides one explicitly", () => {
    expect(populateMetadataFields(
      { name: "", description: "", language: "", logoUrl: "" },
      { name: "Channel", language: "English" },
    ).language).toBe("English");
  });
});
