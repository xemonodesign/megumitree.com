"""Fish Audio S2 Pro（mlx 版）で、とりいの声を真似てサイトの読み上げ音声を作る。

    ~/niseakane/.venv/bin/python ~/Claude/web_torii/tools/tts_fish.py            # 全部
    ~/niseakane/.venv/bin/python ~/Claude/web_torii/tools/tts_fish.py about      # 名前を指定したものだけ
    ~/niseakane/.venv/bin/python ~/Claude/web_torii/tools/tts_fish.py --en       # 英語版（assets/voice/en/）

読ませる文は assets/voice/txt/*.txt（node tools/voice-text.mjs で書き出したもの）。
1行ずつ合成してつなぎ、assets/voice/<名前>.mp3 と、行ごとの終わりの時刻 timing.json を出す。
"""
import json
import subprocess
import sys
from pathlib import Path

import mlx.core as mx
import numpy as np
import soundfile as sf
from mlx_audio.tts.utils import load_model
from mlx_audio.utils import load_audio

MODEL = "mlx-community/fish-audio-s2-pro-bf16"
# 真似させる元の声と、その書き起こし（書き起こしは文字起こしで取ったもの。違っていたら直す）
REF = Path(__file__).resolve().parent.parent / "voice_ref/torii_speech2.m4a"  # 公開しない（.gitignore）
REF_TEXT = "あらゆる現実を、すべて自分の方へねじ曲げたのだ。一週間ばかり、ニューヨークを取材した。テレビゲームやパソコンでゲームをして遊ぶ。物価の変動を考慮して、給付水準を決める必要がある。"
TEMPO = 1.2  # できた声をこの倍率で早口にする（声の高さは変えない）
VOICE = Path(__file__).resolve().parent.parent / "assets/voice"

SEED = 20261129
GAP_LINE = 0.38  # 行の間（秒）
GAP_PARA = 0.85  # 段落の間（秒）

# 読みだけを直す（画面の原稿は変えない）。上から順に置き換える。
READ = [
    ("siki sokdo（しきそくど）", "しきそくど"),
    ("Wandow ワンドウ", "ワンドウ。"),
    ("Macユーザーの方", "マックユーザーのかた"),
    ("Mac", "マック"),
    ("Discord", "ディスコード"),
    ("Xemono", "クセモノ"),
    ("AI", "エーアイ"),
    ("UI", "ユーアイ"),
    ("bot", "ボット"),
    ("note", "ノート"),
    ("3~5人", "さんにんからごにん"),
    ("ニュー木", "ニューき"),
    ("木、と呼ぶと　あ　と返事して", "き、と呼ぶと、あ、と返事して"),
    ("新しい木", "新しいき"),
    ("こういう木", "こういうき"),
    ("この木", "このき"),
    ("荒野", "こうや"),
    ("沈黙の間", "沈黙のあいだ"),
    ("3000サーバー", "さんぜんサーバー"),
    ("プと言ってます", "プ、と言ってます"),
    ("1001個目", "せんいっこめ"),
    ("1000個", "せんこ"),
    ("夜型", "よるがた"),
    ("深夜手当", "しんやてあて"),
    ("手当を", "てあてを"),
    ("賃労働", "ちんろうどう"),
    ("字をデカく", "じをデカく"),
    ("単品", "たんぴん"),
    ("本業は詩です", "本業は、し、です"),
    ("詩ってのは", "し、ってのは"),
    ("意味の端で", "意味のはしで"),
    ("居てほしい", "いてほしい"),
    ("人のすきまで", "人の隙間で"),
    ("飼ってた", "かってた"),
    ("思慮深く", "しりょぶかく"),
    ("こう言う木", "こういうき"),
    ("プといいます", "プ、といいます"),
    ("お急ぎの方", "お急ぎのかた"),
    ("与太話", "よたばなし"),
    ("折紙", "おりがみ"),
    ("相槌", "あいづち"),
    ("昼型", "ひるがた"),
    ("白黒", "しろくろ"),
    ("好きな街は", "好きなまちは"),
    ("叫んでいる街", "叫んでいるまち"),
]

# 英語版の読みの直し
READ_EN = [
    ("siki sokdo", "shiki sokudo"),
    ("Xemono", "Kusemono"),
    ("Newki", "New-kee"),
    ('"Ki"', '"Kee"'),
    ("Wandow", "Wandoh"),
    ("Hai-Robo", "Hi Robo"),
    ('"Pu', '"Poo'),
    ("Chisei", "Chee-say"),
    ("Megumi Torii", "Megoomi Toh-ree"),
    ("Torii", "Toh-ree"),
    ("UIs", "U.I.s"),
    ("3,000", "three thousand"),
    ("Shimokitazawa", "Shimo Kitazawa"),
    ("a CV", "a C.V."),
]

# --en を付けると英語版：assets/voice/en/ の txt を読んで、同じ場所に出す
EN = "--en" in sys.argv
if EN:
    sys.argv.remove("--en")
    VOICE = VOICE / "en"
    TEMPO = 1.1  # 英語は日本語ほど早口にしない


def reading(text: str) -> str:
    for a, b in (READ_EN if EN else READ):
        text = text.replace(a, b)
    return text


def main() -> None:
    only = set(sys.argv[1:])
    model = load_model(MODEL)
    sr = model.sample_rate
    ref_text = REF_TEXT
    ref_wav = VOICE / "_ref.wav"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(REF), "-ac", "1", "-ar", str(sr), str(ref_wav)], check=True)
    ref_audio = load_audio(str(ref_wav), sample_rate=sr)
    ref_wav.unlink()

    def say(text: str) -> np.ndarray:
        mx.random.seed(SEED)
        parts = [np.array(r.audio) for r in model.generate(
            text=text, ref_audio=ref_audio, ref_text=ref_text,
            max_tokens=2048, temperature=0.7, top_p=0.8, top_k=30, verbose=False)]
        return np.concatenate(parts).astype(np.float32)

    timing_path = VOICE / "timing.json"
    timing = json.loads(timing_path.read_text()) if timing_path.exists() else {}

    for txt in sorted((VOICE / "txt").glob("*.txt")):
        name = txt.stem
        if only and name not in only:
            continue
        chunks, ends, t = [], [], 0.0
        pending_gap = 0.0
        for line in txt.read_text().splitlines():
            if not line.strip():
                pending_gap = GAP_PARA
                continue
            if chunks:
                gap = max(pending_gap, GAP_LINE)
                chunks.append(np.zeros(int(sr * gap), dtype=np.float32))
                t += gap
            pending_gap = 0.0
            audio = say(reading(line))
            chunks.append(audio)
            t += len(audio) / sr
            ends.append(round(t, 2))
        wav = VOICE / f"{name}.wav"
        sf.write(wav, np.concatenate(chunks), sr)
        subprocess.run(
            ["ffmpeg", "-v", "error", "-y", "-i", str(wav), "-af", f"atempo={TEMPO}", "-ac", "1", "-b:a", "96k", str(VOICE / f"{name}.mp3")],
            check=True,
        )
        wav.unlink()
        if not name.startswith("react-"):
            timing[name] = [round(e / TEMPO, 2) for e in ends]
            # タイトルコールだけの短い mp3（サイトが先に取っておいて、スクロールした瞬間に鳴らす）
            subprocess.run(
                ["ffmpeg", "-v", "error", "-y", "-i", str(VOICE / f"{name}.mp3"), "-t", str(timing[name][0]), "-ac", "1", "-b:a", "96k", str(VOICE / f"title-{name}.mp3")],
                check=True,
            )
        timing_path.write_text(json.dumps(timing, ensure_ascii=False, indent=1) + "\n")
        print(f"{name}.mp3  {t / TEMPO:.1f}s  {len(ends)} lines", flush=True)


if __name__ == "__main__":
    main()
