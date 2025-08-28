import type { CollectionConfig } from "payload"

export const ServiceChecks: CollectionConfig = {
  slug: "service-checks",
  admin: {
    useAsTitle: "url",
    defaultColumns: [
      "url",
      "availability",
      "responseTime",
      "responseStatus",
      "responseError",
      "certificateError",
      "createdAt",
    ],
    listSearchableFields: ["url"],
  },
  fields: [
    {
      name: "url",
      type: "text",
      required: true,
    },
    {
      name: "availability",
      type: "select",
      options: ["up", "down", "warning"],
      required: true,
    },
    {
      name: "responseTime",
      type: "number",
      required: false,
      min: 0,
    },
    {
      name: "responseStatus",
      type: "number",
      required: false,
    },
    {
      name: "responseError",
      type: "text",
      required: false,
    },
    {
      name: "certificateChain",
      type: "array",
      fields: [
        {
          name: "name",
          type: "text",
          required: true,
        },
        {
          name: "validUntil",
          type: "date",
          required: true,
          admin: {
            date: {
              pickerAppearance: "dayAndTime",
            },
          },
        },
      ],
    },
    {
      name: "certificateError",
      type: "text",
      required: false,
    },
  ],
  timestamps: true,
}
