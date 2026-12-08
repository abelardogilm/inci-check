# frozen_string_literal: true

# Says how far a scan's result can be trusted, so that finding no allergens in
# a photo nobody could read is never reported as a clean result. See
# docs/decisions/0014-scan-quality.md.
class ScanQuality
  MIN_CONFIDENCE = 0.5
  LIST_HEADER = /ingr(?:e|é|É)dient|\binci\b/i

  # True when the OCR read some words with enough average confidence.
  def self.readable?(lines)
    confidences = lines.flat_map(&:words).map(&:confidence).reject(&:negative?)

    confidences.any? && confidences.sum / confidences.size >= MIN_CONFIDENCE
  end

  # texts: the text of each readable image.
  def self.status(texts)
    return "unreadable" if texts.empty?
    return "no_ingredient_list" if texts.none? { |text| text.match?(LIST_HEADER) }

    "ok"
  end
end
