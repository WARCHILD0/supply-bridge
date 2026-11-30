import { publicFaqs } from "../content/public";

export function FAQList({ limit }: { limit?: number }) {
  const items = typeof limit === "number" ? publicFaqs.slice(0, limit) : publicFaqs;
  return <div className="faq-list">
    {items.map((item, index) => <details key={item.question} open={index === 0}>
      <summary>{item.question}<span aria-hidden>+</span></summary>
      <p>{item.answer}</p>
    </details>)}
  </div>;
}
