import type { FormSchema } from "@/lib/formSchema";
import { categories, productFamilies } from "@/data/content";

/**
 * The NEXIO enquiry form, as data. Add, reorder (order), disable (active), relabel or
 * make fields conditional (showWhen) here — no component code changes needed.
 * This file is the seed for the future admin field builder (see README).
 */
export const ENQUIRY_TYPES = [
  { value: "product", label: "Product enquiry" },
  { value: "classroom", label: "Interactive panel / classroom" },
  { value: "installation", label: "Installation or integration" },
  { value: "support", label: "Technical support" },
  { value: "business", label: "Business / institutional requirement" },
  { value: "other", label: "Other" },
];

const productOptions = [
  ...categories.map((c) => ({ value: c.enquiryProduct, label: c.title, group: "Product categories" })),
  ...productFamilies
    .filter((p) => p.status === "published")
    .map((p) => ({ value: p.name, group: "Product families" })),
  { value: "Not sure yet", group: "Other" },
].filter((o, i, all) => all.findIndex((x) => x.value === o.value) === i);

const productTypes = ["product", "classroom", "installation", "business"];

export const enquiryForm: FormSchema = {
  id: "general-enquiry",
  version: 1,
  status: "published",
  fields: [
    { id: "enquiryType", type: "radio", label: "Enquiry type", required: true, options: ENQUIRY_TYPES, order: 10, active: true },
    { id: "name", type: "text", label: "Name", required: true, order: 20, active: true, half: true, autoComplete: "name", validation: "len:2:120" },
    { id: "organisation", type: "text", label: "Organisation / institution", order: 30, active: true, half: true, autoComplete: "organization" },
    { id: "email", type: "email", label: "Email", required: true, order: 40, active: true, half: true, autoComplete: "email" },
    { id: "phone", type: "tel", label: "Phone / WhatsApp", required: true, helper: "Include the country code if outside India.", order: 50, active: true, half: true, autoComplete: "tel" },
    { id: "city", type: "text", label: "City / state", order: 60, active: true, half: true, autoComplete: "address-level2" },
    { id: "product", type: "select", label: "Product / category", options: productOptions, order: 70, active: true, half: true, showWhen: [{ field: "enquiryType", in: productTypes }] },
    {
      id: "roomType", type: "select", label: "Room type", order: 80, active: true, half: true,
      options: [{ value: "Classroom" }, { value: "Lecture hall" }, { value: "Coaching / training room" }, { value: "Meeting room" }, { value: "Other" }],
      showWhen: [{ field: "enquiryType", in: ["classroom"] }],
    },
    {
      id: "panelSize", type: "radio", label: "Preferred display size", order: 90, active: true,
      options: [{ value: "65-inch" }, { value: "75-inch" }, { value: "86-inch" }, { value: "Not sure" }],
      showWhen: [{ field: "enquiryType", in: ["classroom"] }, { field: "product", in: ["Interactive Flat Panel Display"] }],
    },
    {
      id: "quantity", type: "number", label: "Quantity", placeholder: "e.g. 4", order: 100, active: true, half: true, validation: "int:1:9999",
      showWhen: [{ field: "enquiryType", in: productTypes }],
    },
    {
      id: "installation", type: "radio", label: "Installation / deployment required?", order: 110, active: true,
      options: [{ value: "Yes" }, { value: "No" }, { value: "Not sure" }],
      showWhen: [{ field: "enquiryType", in: ["product", "classroom", "installation"] }],
    },
    {
      id: "supportDevice", type: "text", label: "Product or device needing support", order: 120, active: true,
      showWhen: [{ field: "enquiryType", in: ["support"] }],
    },
    { id: "message", type: "textarea", label: "Message / requirement", required: true, order: 130, active: true, validation: "len:10:3000", helper: "Tell us about your space, users and timeline." },
    { id: "sourcePage", type: "hidden", label: "Source page", order: 900, active: true },
  ],
};
