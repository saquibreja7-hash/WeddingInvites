"use client";

import { create } from "zustand";

export type WeddingEventDraft = {
  id: string;
  name: string;
  eventDate: string;
  startTime: string;
  endTime: string;
  venueName: string;
  venueAddress: string;
  dressCode: string;
  description: string;
};

export type WizardState = {
  currentStep: number;
  brideName: string;
  groomName: string;
  weddingDate: string;
  themeId: string;
  events: WeddingEventDraft[];
  coverPhotoName: string;
  story: string;
  setCurrentStep: (step: number) => void;
  updateField: <Key extends keyof WizardFields>(key: Key, value: WizardFields[Key]) => void;
  updateEvent: (id: string, event: Partial<WeddingEventDraft>) => void;
  addEvent: () => void;
  removeEvent: (id: string) => void;
  moveEvent: (id: string, direction: "up" | "down") => void;
};

type WizardFields = Pick<
  WizardState,
  "brideName" | "groomName" | "weddingDate" | "themeId" | "coverPhotoName" | "story"
>;

const defaultEvents: WeddingEventDraft[] = [
  {
    id: "haldi",
    name: "Haldi",
    eventDate: "",
    startTime: "10:00",
    endTime: "",
    venueName: "",
    venueAddress: "",
    dressCode: "Yellow",
    description: "",
  },
  {
    id: "mehendi",
    name: "Mehendi",
    eventDate: "",
    startTime: "17:00",
    endTime: "",
    venueName: "",
    venueAddress: "",
    dressCode: "Festive",
    description: "",
  },
  {
    id: "sangeet",
    name: "Sangeet",
    eventDate: "",
    startTime: "19:00",
    endTime: "",
    venueName: "",
    venueAddress: "",
    dressCode: "Cocktail Indian",
    description: "",
  },
  {
    id: "wedding",
    name: "Wedding",
    eventDate: "",
    startTime: "09:30",
    endTime: "",
    venueName: "",
    venueAddress: "",
    dressCode: "Traditional",
    description: "",
  },
  {
    id: "reception",
    name: "Reception",
    eventDate: "",
    startTime: "19:30",
    endTime: "",
    venueName: "",
    venueAddress: "",
    dressCode: "Formal",
    description: "",
  },
];

export const useWizardStore = create<WizardState>((set) => ({
  currentStep: 1,
  brideName: "",
  groomName: "",
  weddingDate: "",
  themeId: "royal",
  events: defaultEvents,
  coverPhotoName: "",
  story: "",
  setCurrentStep: (step) => set({ currentStep: Math.min(5, Math.max(1, step)) }),
  updateField: (key, value) => set({ [key]: value }),
  updateEvent: (id, event) =>
    set((state) => ({
      events: state.events.map((item) => (item.id === id ? { ...item, ...event } : item)),
    })),
  addEvent: () =>
    set((state) => ({
      events: [
        ...state.events,
        {
          id: crypto.randomUUID(),
          name: "New event",
          eventDate: state.weddingDate,
          startTime: "18:00",
          endTime: "",
          venueName: "",
          venueAddress: "",
          dressCode: "",
          description: "",
        },
      ],
    })),
  removeEvent: (id) =>
    set((state) => ({
      events: state.events.filter((event) => event.id !== id),
    })),
  moveEvent: (id, direction) =>
    set((state) => {
      const index = state.events.findIndex((event) => event.id === id);
      const nextIndex = direction === "up" ? index - 1 : index + 1;

      if (index < 0 || nextIndex < 0 || nextIndex >= state.events.length) {
        return state;
      }

      const events = [...state.events];
      const [event] = events.splice(index, 1);
      events.splice(nextIndex, 0, event);

      return { events };
    }),
}));
