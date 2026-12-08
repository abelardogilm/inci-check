# frozen_string_literal: true

require "rails_helper"

RSpec.describe ScanQuality do
  def line(*confidences)
    words = confidences.map { |confidence| OcrClient::Word.new(text: "word", confidence: confidence) }
    OcrClient::Line.new(text: "word", confidence: 0.0, words: words)
  end

  describe ".readable?" do
    it "is false when no text was read" do
      expect(described_class.readable?([])).to be(false)
    end

    it "is false when the average word confidence is low" do
      expect(described_class.readable?([line(0.2, 0.3), line(0.6)])).to be(false)
    end

    it "is true when the average word confidence reaches the minimum" do
      expect(described_class.readable?([line(0.4, 0.6)])).to be(true)
    end

    it "ignores words without a confidence" do
      expect(described_class.readable?([line(-1.0, 0.7)])).to be(true)
    end
  end

  describe ".status" do
    it "is unreadable when no image could be read" do
      expect(described_class.status([])).to eq("unreadable")
    end

    it "reports a missing ingredient list" do
      expect(described_class.status(["400 ml e Hamburg"])).to eq("no_ingredient_list")
    end

    ["Ingredients: Aqua", "INGREDIENTES: Aqua", "INGRÉDIENTS : Aqua", "INCI: Aqua"].each do |text|
      it "recognizes the header in #{text.inspect}" do
        expect(described_class.status([text])).to eq("ok")
      end
    end

    it "only needs the header in one of the images" do
      expect(described_class.status(["Ingredients: Aqua", "Limonene, Parfum"])).to eq("ok")
    end
  end
end
