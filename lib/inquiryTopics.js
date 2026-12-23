'use client';

/**
 * Lightweight client-side pub/sub so clicking "이 주제로 문의하기" on a service
 * or tool naturally pre-selects that topic in the Contact form without any
 * gimmicky shopping-cart UI.
 */

const EVENT_NAME = 'smartworklab:inquiry-topic';
let selectedTopics = [];

function emit() {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent(EVENT_NAME, { detail: [...selectedTopics] }));
}

export function getSelectedTopics() {
  return [...selectedTopics];
}

export function addInquiryTopic(topicLabel) {
  if (!topicLabel) return;
  if (!selectedTopics.includes(topicLabel)) {
    selectedTopics = [...selectedTopics, topicLabel];
    emit();
  }
}

export function toggleInquiryTopic(topicLabel) {
  if (!topicLabel) return;
  if (selectedTopics.includes(topicLabel)) {
    selectedTopics = selectedTopics.filter((item) => item !== topicLabel);
  } else {
    selectedTopics = [...selectedTopics, topicLabel];
  }
  emit();
}

export function subscribeInquiryTopics(listener) {
  if (typeof window === 'undefined') return () => {};
  const handler = (event) => listener(event.detail || getSelectedTopics());
  window.addEventListener(EVENT_NAME, handler);
  return () => window.removeEventListener(EVENT_NAME, handler);
}
