import { defineType, defineField } from "sanity";

export default defineType({
  name: "quoteBackgroundImage",
  title: "Quote Background Image",
  type: "document",
  fields: [
    defineField({
      name: "name",
      title: "Name",
      type: "string",
    }),
    defineField({
      name: "quoteBackground",
      title: "QuoteBackground",
      type: "image",
    }),
  ],
});
