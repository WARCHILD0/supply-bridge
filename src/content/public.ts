export const publicFaqs = [
  {
    question: "Who can use Supply Bridge?",
    answer: "Supply Bridge is designed for verified hospitals, clinics, pharmacies and medical suppliers. Each organization operates from its own workspace and can act only on its own stock, requests and transfers.",
  },
  {
    question: "How does Supply Bridge find available stock?",
    answer: "When a facility creates a request, Supply Bridge compares the item, quantity, location, shelf life and other eligibility details with stock listed by participating facilities. The team still reviews and accepts the final offer.",
  },
  {
    question: "What happens after an offer is accepted?",
    answer: "The requesting facility funds the agreed transfer. In the prototype, that payment is placed in simulated escrow while the sending facility prepares and dispatches the stock.",
  },
  {
    question: "When is payment released?",
    answer: "Payment is released to the sending facility only after the receiving facility verifies the package label and confirms that the correct stock has arrived.",
  },
  {
    question: "How does package confirmation work?",
    answer: "Each package label identifies the product, quantity, batch, sending facility, receiving facility and transfer. The receiving team scans or enters the label code to confirm receipt and close the recorded handoff.",
  },
  {
    question: "What if the network cannot cover the full request?",
    answer: "Supply Bridge can surface supplier fallback options for the remaining quantity so the facility can continue sourcing without losing the original request context.",
  },
  {
    question: "Is this prototype ready for live clinical use?",
    answer: "No. Live operation requires facility and supplier verification, regulatory review, production payment infrastructure, provenance controls, secure logistics and operational monitoring.",
  },
];
