import { within } from "@testing-library/react";
import { expect } from "vitest";

export function expectElementBefore(first: HTMLElement, second: HTMLElement) {
  expect(first.compareDocumentPosition(second) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
}

export function expectElementsInOrder(elements: readonly HTMLElement[]) {
  for (let index = 1; index < elements.length; index += 1) {
    expectElementBefore(elements[index - 1]!, elements[index]!);
  }
}

export function expectDisjointElements(target: HTMLElement, others: readonly HTMLElement[]) {
  for (const other of others) {
    expect(other).not.toContainElement(target);
    expect(target).not.toContainElement(other);
  }
}

export function expectVisibleText(container: HTMLElement, text: string | RegExp): HTMLElement {
  const matches = within(container).getAllByText(text);
  expect(matches.length).toBeGreaterThan(0);

  for (const match of matches) {
    expect(match).toBeVisible();
  }

  return matches[0]!;
}

export function expectVisibleLink(link: HTMLElement, href: string) {
  expect(link).toBeVisible();
  expect(link).toHaveAttribute("href", href);
}

export function expectVisibleImage(image: HTMLElement, src: string) {
  expect(image).toBeVisible();
  expect(image).toHaveAttribute("src", src);
}

export function findListItem(container: HTMLElement, matcher: string | RegExp): HTMLElement {
  const items = within(container).getAllByRole("listitem");
  const match = items.find((item) => {
    const content = item.textContent ?? "";
    return typeof matcher === "string" ? content.includes(matcher) : matcher.test(content);
  });

  expect(match).toBeDefined();

  return match!;
}
