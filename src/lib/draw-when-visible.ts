export function drawWhenVisible(element: Element | null) {
  if (!element) {
    return undefined;
  }
  const observer = new IntersectionObserver(
    ([entry]) => {
      if (entry?.isIntersecting) {
        element.setAttribute("data-drawn", "");
        observer.disconnect();
      }
    },
    { rootMargin: "0px 0px -48px 0px" },
  );
  observer.observe(element);
  return () => observer.disconnect();
}
