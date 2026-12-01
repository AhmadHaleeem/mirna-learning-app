#!/usr/bin/env python3
"""
OpenAI Studio Voice Generator for Mirna Science App (Python Version)
Generates high-fidelity MP3 voices using gpt-4o-mini-tts / tts-1 with custom instructions.

Usage:
    export OPENAI_API_KEY="sk-..."
    python3 scripts/generate_science_audio.py
"""

import asyncio
import os
import sys
from pathlib import Path

try:
    from openai import AsyncOpenAI
except ImportError:
    print("❌ الرجاء تثبيت مكتبة openai:\n  pip install openai")
    sys.exit(1)

api_key = os.environ.get("OPENAI_API_KEY")
if not api_key:
    if len(sys.argv) > 1:
        api_key = sys.argv[1]
    else:
        print("❌ الرجاء تحديد مفتاح OPENAI_API_KEY:")
        print("  export OPENAI_API_KEY='sk-...'")
        print("  python3 scripts/generate_science_audio.py")
        sys.exit(1)

client = AsyncOpenAI(api_key=api_key)
output_dir = Path(__file__).resolve().parent.parent / "audio" / "science"
output_dir.mkdir(parents=True, exist_ok=True)

AUDIO_MANIFEST = [
    {
        "id": "welcome",
        "input": "أَهْلًا بِالْمُسْتَكْشِفَةِ مِيرْنَا فِي وَاحَةِ الطَّبِيعَةِ! دَرْسُ الْيَوْمِ فِي مَادَّةِ الْعُلُومِ: كَيْفَ تَعْتَنِي الْحَيَوَانَاتُ بِصِغَارِهَا. صَنِّفِي أَبْطَالَ الرِّعَايَةِ، وَاكْتَشِفِي مِسْطَرَةَ الزَّمَنِ الذَّكِيَّةَ!",
        "voice": "marin",
        "instructions": "Delivery: Warm, lively, inspiring, and engaging for a 9-year-old girl named Mirna exploring nature.\nTone: Enthusiastic, friendly, clear Arabic pronunciation."
    },
    {
        "id": "animal_sparrow",
        "input": "اَلْعُصْفُورُ: اَلْأُمُّ تَرْقُدُ ثَمَانِيَةَ عَشَرَ يَوْمًا عَلَى الْبَيْضِ، وَالْأَبُ يَجْلِبُ الطَّعَامَ، وَالرِّعَايَةُ تَسْتَمِرُّ شَهْرًا كَامِلًا حَتَّى يَطِيرَ الصِّغَارُ. رِعَايَةُ كِلَا الْوَالِدَيْنِ.",
        "voice": "marin",
        "instructions": "Delivery: Gentle, educational, storyteller cadence highlighting teamwork between mother and father sparrow."
    },
    {
        "id": "animal_turtle",
        "input": "اَلسُّلَحْفَاةُ الْبَحْرِيَّةُ: تَدْفِنُ الْأُمُّ الْبَيْضَ فِي الرَّمْلِ وَتَعُودُ لِلْبَحْرِ، يَزْحَفُ الصِّغَارُ فَوْرَ الْفَقْسِ نَحْوَ الْبَحْرِ بِأَنْفُسِهِمْ. يَعْتَمِدُ عَلَى نَفْسِهِ.",
        "voice": "marin",
        "instructions": "Delivery: Adventurous, brisk, celebrating the brave little sea turtles crawling to the ocean waves."
    },
    {
        "id": "animal_kangaroo",
        "input": "اَلْكَنْغَرُ: يَعِيشُ الصَّغِيرُ فِي جِرَابِ أُمِّهِ سَبْعَةَ أَشْهُرٍ كَامِلَةً يَأْكُلُ وَيَنَامُ، ثُمَّ يَسْتَقِلُّ وَيَنْطَلِقُ. رِعَايَةُ الْأُمِّ.",
        "voice": "marin",
        "instructions": "Delivery: Sweet, nurturing, tender, evoking the cozy warmth of the mother kangaroo pouch."
    },
    {
        "id": "animal_ostrich",
        "input": "اَلنَّعَامُ: يَرْقُدُ الْأَبُ عَلَى الْبَيْضِ شَهْرَيْنِ، وَيَتَنَاوَبُ الْوَالِدَانِ عَلَى حِمَايَةِ الصَّغِيرِ وَرِعَايَتِهِ لِعَامَيْنِ كَامِلَيْنِ. رِعَايَةُ كِلَا الْوَالِدَيْنِ.",
        "voice": "marin",
        "instructions": "Delivery: Grand, inspiring, emphasizing dedication of ostrich parents in the savannah."
    },
    {
        "id": "animal_penguin",
        "input": "اَلْبِطْرِيقُ: يَرْقُدُ الْأَبُ عَلَى الْبَيْضَةِ صَابِرًا فِي صَقِيعِ الْجَلِيدِ لِحِمَايَتِهَا مِنَ التَّجَمُّدِ، ثُمَّ يَتَشَارَكُ الْأَبَوَانِ الرِّعَايَةَ. بُطُولَةُ الْأَبِ أَوَّلًا ثُمَّ تَعَاوُنُ الْوَالِدَيْنِ.",
        "voice": "marin",
        "instructions": "Delivery: Heroic, emotional, honoring the brave father penguin standing in freezing ice for two months."
    },
    {
        "id": "animal_frog",
        "input": "اَلضَّفْدَعُ: تَضَعُ الْأُنْثَى الْبَيْضَ فِي الْمَاءِ، وَيَفْقِسُ لِيَخْرُجَ الشَّرْغُوفُ سَابِحًا وَمُعْتَمِدًا عَلَى نَفْسِهِ فَوْرًا. يَعْتَمِدُ عَلَى نَفْسِهِ.",
        "voice": "marin",
        "instructions": "Delivery: Playful, fast-paced, spirited depiction of the tadpole swimming independently."
    },
    {
        "id": "animal_rabbit",
        "input": "اَلْأَرْنَبُ: تَرْعَى الْأُمُّ صِغَارَهَا الضِّعَافَ خَمْسَةَ عَشَرَ يَوْمًا فَقَطْ ثُمَّ يَنْطَلِقُونَ. رِعَايَةُ الْأُمِّ.",
        "voice": "marin",
        "instructions": "Delivery: Quick, lively, hopping rhythm describing 15-day intensive rabbit care."
    },
    {
        "id": "animal_tiger",
        "input": "اَلنَّمِرُ: تَرْعَى الْأُمُّ شِبْلَهَا عَامَيْنِ كَامِلَيْنِ لِتَعْلِيمِهِ مَهَارَاتِ الصَّيْدِ وَالْبَقَاءِ فِي الْغَابَةِ. رِعَايَةُ الْأُمِّ.",
        "voice": "marin",
        "instructions": "Delivery: Majestic, strong, adventurous school-of-survival tone."
    },
    {
        "id": "quiz_q7",
        "input": "هَلْ تَحْتَاجُ صِغَارُ الضَّفْدَعِ (الشَّرَاغِيفُ) أُمَّهَا لِتُعَلِّمَهَا السِّبَاحَةَ وَصَيْدَ الْغِذَاءِ فِي الْمَاءِ؟",
        "voice": "marin",
        "instructions": "Delivery: Exaggerated and theatrical, with dramatic pauses, sudden outbursts, and gleeful cackling.\nVoice: High-energy, eccentric, and slightly unhinged.\nTone: Excited, chaotic, and grandiose.\nPronunciation: Sharp and expressive Arabic."
    }
]

async def generate_item(item):
    target = output_dir / f"{item['id']}.mp3"
    if target.exists():
        print(f"⏩ [موجود مسبقاً] {target.name}")
        return

    print(f"🎙️ جاري توليد: {target.name} ...")
    try:
        response = await client.audio.speech.create(
            model="gpt-4o-mini-tts",
            voice=item.get("voice", "marin"),
            input=item["input"],
            instructions=item.get("instructions", "")
        )
        with open(target, "wb") as f:
            f.write(response.content)
        print(f"✅ تم الحفظ: {target.name}")
    except Exception as e:
        print(f"⚠️ فشل بـ gpt-4o-mini-tts ({e})، محاولة بـ tts-1...")
        try:
            response = await client.audio.speech.create(
                model="tts-1",
                voice=item.get("voice", "marin"),
                input=item["input"]
            )
            with open(target, "wb") as f:
                f.write(response.content)
            print(f"✅ تم الحفظ بـ tts-1: {target.name}")
        except Exception as err:
            print(f"❌ خطأ نهائي: {err}")

async def main():
    print("🚀 بدء التوليد الصوتي لواحة العلوم...")
    for item in AUDIO_MANIFEST:
        await generate_item(item)
        await asyncio.sleep(0.5)
    print("🎉 انتهى التوليد الصوتي!")

if __name__ == "__main__":
    asyncio.run(main())
