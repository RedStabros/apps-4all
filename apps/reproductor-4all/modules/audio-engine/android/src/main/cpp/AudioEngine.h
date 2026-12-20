#pragma once

#include <memory>
#include <string>
#include <mutex>
#include <array>
#include <vector>
#include <atomic>
#include <oboe/Oboe.h>
#include "LockFreeRingBuffer.h"
#include "ParametricEQ.h"
#include "AMediaDecoder.h"

class AudioEngine : public oboe::AudioStreamDataCallback,
                    public oboe::AudioStreamErrorCallback {
public:
    static constexpr int SPECTRUM_BINS = 20;
    static constexpr int WAVEFORM_BARS = 36;

    static AudioEngine& getInstance();

    bool openFile(const std::string& filePath);
    bool openFd(int fd, int64_t length);
    bool prepareNextFile(const std::string& filePath);
    bool prepareNextFd(int fd, int64_t length);
    void clearNextTrack();

    void play();
    void pause();
    void stop();
    void seekTo(int64_t positionMs);
    void setBandParams(int bandIndex, float frequencyHz, float gainDb, float qFactor);
    void setVisualizerEnabled(bool enabled);
    void setNormalizationEnabled(bool enabled);
    void setMixerFadeSeconds(int seconds);

    int64_t getPositionMs() const;
    int64_t getDurationMs() const;
    bool isPlaying() const;
    bool isTrackFinished() const;
    bool consumeCrossfadeSwapped();
    void getVisualizerData(float* outSpectrum, int spectrumLen, float* outWaveform, int waveformLen);

    // Callbacks de Google Oboe
    oboe::DataCallbackResult onAudioReady(oboe::AudioStream *oboeStream, void *audioData, int32_t numFrames) override;
    void onErrorAfterClose(oboe::AudioStream *oboeStream, oboe::Result error) override;

private:
    AudioEngine();
    ~AudioEngine();

    bool initOboeStream();
    void closeOboeStream();
    void resetDeckResampler(int deckIdx);
    size_t readDeckFrames(int deckIdx, float* outStereo, int32_t numFrames);
    void updateVisualizerFromPCM(const float* interleavedStereo, int32_t numFrames);

    // Dual-Deck architecture for true Equal-Power DJ Crossfade
    LockFreeRingBuffer mRingBuffers[2];
    std::unique_ptr<AMediaDecoder> mDecoders[2];
    std::atomic<int> mActiveDeck{0};
    std::atomic<int32_t> mDeckSampleRates[2];

    // Per-deck fractional resampler state (only active when deck SR != Oboe stream SR)
    double mDeckResamplePhase[2] = {0.0, 0.0};
    float mDeckPrevL[2] = {0.0f, 0.0f};
    float mDeckPrevR[2] = {0.0f, 0.0f};
    float mDeckCurrL[2] = {0.0f, 0.0f};
    float mDeckCurrR[2] = {0.0f, 0.0f};
    bool mDeckPrimed[2] = {false, false};

    // Pre-allocated scratch buffer for crossfade mixing (0 dynamic allocs on audio thread)
    std::vector<float> mCrossfadeScratch;

    ParametricEQ mParametricEQ;

    std::mutex mEngineMutex;
    std::shared_ptr<oboe::AudioStream> mStream;
    std::atomic<bool> mIsPlaying{false};
    int32_t mSampleRate = 48000;

    // Performance & DSP feature toggles (lock-free atomics)
    std::atomic<bool> mVisualizerEnabled{false};
    std::atomic<bool> mNormalizationEnabled{false};
    std::atomic<int> mMixerFadeSeconds{0};

    // Dual-Deck crossfade state (lock-free between audio thread & control thread)
    std::atomic<bool> mNextPrepared{false};
    std::atomic<bool> mCrossfading{false};
    std::atomic<bool> mCrossfadeSwapped{false};
    int64_t mCrossfadeTotalFrames = 0;
    int64_t mCrossfadeFramePos = 0;
    bool mNextSkippingLeadingSilence = false;
    int mNextLeadingSilenceSkipped = 0;

    // Real-time slow RMS normalizer state
    float mEnvRms = 0.2f;
    float mNormGain = 1.0f;

    // Single-deck fade-in / smart-silence state (when starting manually)
    int64_t mFadeInFramesRemaining = 0;
    int64_t mFadeInTotalFrames = 0;
    bool mSkippingLeadingSilence = false;
    int mLeadingSilenceFramesSkipped = 0;

    // Real-time visualizer buffers (lock-free atomic floats)
    std::array<std::atomic<float>, SPECTRUM_BINS> mSpectrum{};
    std::array<std::atomic<float>, WAVEFORM_BARS> mWaveform{};
    int mWaveformWriteIdx = 0;
    int mVisFrameCounter = 0;
};
