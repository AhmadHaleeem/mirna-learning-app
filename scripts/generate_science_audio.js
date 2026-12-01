/**
 * OpenAI Studio Voice Generator for Mirna Science App
 * Generates real, natural AI voices for all sentences in the Science Oasis lesson
 * using OpenAI's gpt-4o-mini-tts / tts-1 with custom expressive instructions.
 *
 * Usage:
 *   OPENAI_API_KEY="sk-..." node scripts/generate_science_audio.js
 * Or:
 *   node scripts/generate_science_audio.js sk-...
 */

const fs = require('fs');
const path = require('path');

const apiKey = process.argv[2] || process.env.OPENAI_API_KEY;

if (!apiKey) {
    console.error('\x1b[31m%s\x1b[0m', '❌ خطأ: يرجى تمرير مفتاح OpenAI API Key.');
    console.log('طريقة التشغيل:\n  OPENAI_API_KEY="sk-..." node scripts/generate_science_audio.js\nأو:\n  node scripts/generate_science_audio.js sk-...');
    process.exit(1);
}

const OUTPUT_DIR = path.join(__dirname, '..', 'audio', 'science');
if (!fs.existsSync(OUTPUT_DIR)) {
    fs.mkdirSync(OUTPUT_DIR, { recursive: true });
}

// Full Audio Sentences Manifest
const AUDIO_MANIFEST = [
    {
        id: 'welcome',
        input: 'أَهْلًا بِالْمُسْتَكْشِفَةِ مِيرْنَا فِي وَاحَةِ الطَّبِيعَةِ! دَرْسُ الْيَوْمِ فِي مَادَّةِ الْعُلُومِ: كَيْفَ تَعْتَنِي الْحَيَوَانَاتُ بِصِغَارِهَا. صَنِّفِي أَبْطَالَ الرِّعَايَةِ، وَاكْتَشِفِي مِسْطَرَةَ الزَّمَنِ الذَّكِيَّةَ!',
        voice: 'marin',
        instructions: 'Delivery: Warm, lively, inspiring, and engaging for a 9-year-old girl named Mirna exploring nature.\nTone: Enthusiastic, friendly, clear Arabic pronunciation with proper diacritics.'
    },
    // Animals
    {
        id: 'animal_sparrow',
        input: 'اَلْعُصْفُورُ: اَلْأُمُّ تَرْقُدُ ثَمَانِيَةَ عَشَرَ يَوْمًا عَلَى الْبَيْضِ، وَالْأَبُ يَجْلِبُ الطَّعَامَ، وَالرِّعَايَةُ تَسْتَمِرُّ شَهْرًا كَامِلًا حَتَّى يَطِيرَ الصِّغَارُ. رِعَايَةُ كِلَا الْوَالِدَيْنِ.',
        voice: 'marin',
        instructions: 'Delivery: Gentle, educational, storyteller cadence highlighting teamwork between mother and father sparrow.'
    },
    {
        id: 'animal_turtle',
        input: 'اَلسُّلَحْفَاةُ الْبَحْرِيَّةُ: تَدْفِنُ الْأُمُّ الْبَيْضَ فِي الرَّمْلِ وَتَعُودُ لِلْبَحْرِ، يَزْحَفُ الصِّغَارُ فَوْرَ الْفَقْسِ نَحْوَ الْبَحْرِ بِأَنْفُسِهِمْ. يَعْتَمِدُ عَلَى نَفْسِهِ.',
        voice: 'marin',
        instructions: 'Delivery: Adventurous, brisk, celebrating the brave little sea turtles crawling to the ocean waves.'
    },
    {
        id: 'animal_kangaroo',
        input: 'اَلْكَنْغَرُ: يَعِيشُ الصَّغِيرُ فِي جِرَابِ أُمِّهِ سَبْعَةَ أَشْهُرٍ كَامِلَةً يَأْكُلُ وَيَنَامُ، ثُمَّ يَسْتَقِلُّ وَيَنْطَلِقُ. رِعَايَةُ الْأُمِّ.',
        voice: 'marin',
        instructions: 'Delivery: Sweet, nurturing, tender, evoking the cozy warmth of the mother kangaroo pouch.'
    },
    {
        id: 'animal_ostrich',
        input: 'اَلنَّعَامُ: يَرْقُدُ الْأَبُ عَلَى الْبَيْضِ شَهْرَيْنِ، وَيَتَنَاوَبُ الْوَالِدَانِ عَلَى حِمَايَةِ الصَّغِيرِ وَرِعَايَتِهِ لِعَامَيْنِ كَامِلَيْنِ. رِعَايَةُ كِلَا الْوَالِدَيْنِ.',
        voice: 'marin',
        instructions: 'Delivery: Grand, inspiring, emphasizing the two-year dedication of ostrich parents in the savannah.'
    },
    {
        id: 'animal_penguin',
        input: 'اَلْبِطْرِيقُ: يَرْقُدُ الْأَبُ عَلَى الْبَيْضَةِ صَابِرًا فِي صَقِيعِ الْجَلِيدِ لِحِمَايَتِهَا مِنَ التَّجَمُّدِ، ثُمَّ يَتَشَارَكُ الْأَبَوَانِ الرِّعَايَةَ. بُطُولَةُ الْأَبِ أَوَّلًا ثُمَّ تَعَاوُنُ الْوَالِدَيْنِ.',
        voice: 'marin',
        instructions: 'Delivery: Heroic, emotional, honoring the brave father penguin standing in freezing ice for two months.'
    },
    {
        id: 'animal_frog',
        input: 'اَلضَّفْدَعُ: تَضَعُ الْأُنْثَى الْبَيْضَ فِي الْمَاءِ، وَيَفْقِسُ لِيَخْرُجَ الشَّرْغُوفُ سَابِحًا وَمُعْتَمِدًا عَلَى نَفْسِهِ فَوْرًا. يَعْتَمِدُ عَلَى نَفْسِهِ.',
        voice: 'marin',
        instructions: 'Delivery: Playful, fast-paced, spirited depiction of the tadpole swimming independently.'
    },
    {
        id: 'animal_rabbit',
        input: 'اَلْأَرْنَبُ: تَرْعَى الْأُمُّ صِغَارَهَا الضِّعَافَ خَمْسَةَ عَشَرَ يَوْمًا فَقَطْ ثُمَّ يَنْطَلِقُونَ. رِعَايَةُ الْأُمِّ.',
        voice: 'marin',
        instructions: 'Delivery: Quick, lively, hopping rhythm describing the short 15-day intensive rabbit care.'
    },
    {
        id: 'animal_tiger',
        input: 'اَلنَّمِرُ: تَرْعَى الْأُمُّ شِبْلَهَا عَامَيْنِ كَامِلَيْنِ لِتَعْلِيمِهِ مَهَارَاتِ الصَّيْدِ وَالْبَقَاءِ فِي الْغَابَةِ. رِعَايَةُ الْأُمِّ.',
        voice: 'marin',
        instructions: 'Delivery: Majestic, strong, adventurous school-of-survival tone.'
    },
    // Milestones
    {
        id: 'milestone_0',
        input: 'مَحَطَّةُ: اَللَّحْظَةُ الْأُولَى، اِسْتِقْلَالٌ فَوْرِيٌّ. لِمَاذَا يَسْتَقِلُّ الصِّغَارُ فَوْرًا؟ اَلسُّلَحْفَاةُ الْبَحْرِيَّةُ وَالشَّرْغُوفُ يَمْتَلِكَانِ غَرِيزَةً فِطْرِيَّةً قَوِيَّةً تَدْفَعُهُمَا لِلسِّبَاحَةِ وَالْبَحْثِ عَنِ الطَّعَامِ دُونَ حَاجَةٍ لِتَعْلِيمٍ!',
        voice: 'marin',
        instructions: 'Delivery: Curious, scientific discovery tone explaining immediate independence.'
    },
    {
        id: 'milestone_1',
        input: 'مَحَطَّةُ: خَمْسَةَ عَشَرَ يَوْمًا، رِعَايَةٌ سَرِيعَةٌ وَمُكَثَّفَةٌ. لِمَاذَا يَكْتَفِي الْأَرْنَبُ بِخَمْسَةَ عَشَرَ يَوْمًا؟ لِأَنَّ حَلِيبَ الْأُمِّ الْغَنِيَّ يُسَاعِدُ الصِّغَارَ عَلَى فَتْحِ عُيُونِهَا وَالرَّكْضِ سَرِيعًا هَرَبًا مِنَ الْأَخْطَارِ.',
        voice: 'marin',
        instructions: 'Delivery: Enthusiastic, explanatory, clear for children.'
    },
    {
        id: 'milestone_2',
        input: 'مَحَطَّةُ: شَهْرٌ وَاحِدٌ، تَعَاوُنٌ مُتَكَامِلٌ حَتَّى الطَّيَرَانِ. لِمَاذَا يَسْتَغْرِقُ الْعُصْفُورُ شَهْرًا كَامِلًا؟ تَحْتَاجُ أَفْرَاخُ الْعُصْفُورِ إِلَى ثَمَانِيَةَ عَشَرَ يَوْمًا لِفَقْسِ الْبَيْضِ، ثُمَّ يَنْمُو الرِّيشُ لِتَقْوَى عَلَى الطَّيَرَانِ بِمُسَاعَدَةِ طَعَامِ الْأَبِ.',
        voice: 'marin',
        instructions: 'Delivery: Friendly, educational, narrative style.'
    },
    {
        id: 'milestone_3',
        input: 'مَحَطَّةُ: شَهْرَانِ، بُطُولَةٌ فِي صَقِيعِ الْجَلِيدِ. لِمَاذَا يَرْقُدُ أَبُو الْبِطْرِيقِ شَهْرَيْنِ فِي الْجَلِيدِ؟ يَضَعُ الْأَبُ الْبَيْضَةَ عَلَى قَدَمَيْهِ وَيُغَطِّيهَا بِجِلْدِهِ الدَّافِئِ صَائِمًا لِشَهْرَيْنِ حَتَّى لَا تَتَجَمَّدَ الْبَيْضَةُ.',
        voice: 'marin',
        instructions: 'Delivery: Dramatic, awe-inspiring, chilly winter atmosphere.'
    },
    {
        id: 'milestone_4',
        input: 'مَحَطَّةُ: سَبْعَةُ أَشْهُرٍ، جِرَابُ الْأَمَانِ الدَّافِئُ. لِمَاذَا يَعِيشُ صَغِيرُ الْكَنْغَرِ سَبْعَةَ أَشْهُرٍ فِي الْجِرَابِ؟ يُولَدُ صَغِيرُ الْكَنْغَرِ بِحَجْمِ حَبَّةِ الْفُولِ، فَيَكُونُ جِرَابُ الْأُمِّ هُوَ الْحَاضِنَةَ الَّتِي تُرْضِعُهُ وَتَحْمِيهِ حَتَّى يَقْوَى عَلَى الْقَفْزِ.',
        voice: 'marin',
        instructions: 'Delivery: Warm, cuddly, amazed by nature’s wonders.'
    },
    {
        id: 'milestone_5',
        input: 'مَحَطَّةُ: عَامَانِ، مَدْرَسَةُ الْمَهَارَاتِ وَالْبَقَاءِ. لِمَاذَا تَسْتَمِرُّ رِعَايَةُ النَّمِرِ وَالنَّعَامِ عَامَيْنِ كَامِلَيْنِ؟ مَهَارَاتُ الصَّيْدِ وَالْمُطَارَدَةِ عِنْدَ النَّمِرِ مُعَقَّدَةٌ وَتَتَطَلَّبُ تَدْرِيبًا طَوِيلًا مِنَ الْأُمِّ، وَكَذَلِكَ صِغَارُ النَّعَامِ تَحْتَاجُ حِمَايَةَ الْوَالِدَيْنِ مِنَ الْمُفْتَرِسَاتِ.',
        voice: 'marin',
        instructions: 'Delivery: Powerful, exciting wildlife safari tone.'
    },
    // Quiz Questions
    {
        id: 'quiz_q1',
        input: 'أَضَعُ بَيْضِي فِي رِمَالِ الشَّاطِئِ الدَّافِئَةِ وَأَعُودُ لِلْبَحْرِ فَوْرًا، وَصِغَارِي يَزْحَفُونَ نَحْوَ الْمَاءِ بِأَنْفُسِهِمْ دُونَ حَاجَةٍ لِمُسَاعَدَةٍ! مَنْ أَنَا؟',
        voice: 'marin',
        instructions: 'Delivery: Mysterious riddle master, playful pause before "من أنا؟".'
    },
    {
        id: 'quiz_q2',
        input: 'فِي صَقِيعِ الْقُطْبِ الْمُتَجَمِّدِ، مَنْ هُوَ الْأَبُ الصَّابِرُ الَّذِي يَحْمِلُ الْبَيْضَةَ عَلَى قَدَمَيْهِ شَهْرَيْنِ كَامِلَيْنِ صَائِمًا حَتَّى لَا تَتَجَمَّدَ؟',
        voice: 'marin',
        instructions: 'Delivery: Thought-provoking quizmaster with theatrical excitement.'
    },
    {
        id: 'quiz_q3',
        input: 'لِمَاذَا يَعِيشُ صَغِيرُ الْكَنْغَرِ سَبْعَةَ أَشْهُرٍ كَامِلَةً دَاخِلَ جِرَابِ أُمِّهِ قَبْلَ أَنْ يَنْطَلِقَ؟',
        voice: 'marin',
        instructions: 'Delivery: Curious and engaging inquiry, inviting smart deduction.'
    },
    {
        id: 'quiz_q4',
        input: 'أَيُّ هَذِهِ الْحَيَوَانَاتِ يَكْتَفِي بِفَتْرَةِ رِعَايَةٍ سَرِيعَةٍ جِدًّا مُدَّتُهَا خَمْسَةَ عَشَرَ يَوْمًا فَقَطْ؟',
        voice: 'marin',
        instructions: 'Delivery: Speedy and lively quiz tone.'
    },
    {
        id: 'quiz_q5',
        input: 'فِي عَائِلَةِ الْعُصْفُورِ، كَيْفَ يَتَعَاوَنُ الْأَبَوَانِ مَعًا فِي رِعَايَةِ الصِّغَارِ؟',
        voice: 'marin',
        instructions: 'Delivery: Warm, friendly pedagogical question.'
    },
    {
        id: 'quiz_q6',
        input: 'تَسْتَمِرُّ رِعَايَةُ أُمِّ النَّمِرِ لِشِبْلِهَا عَامَيْنِ كَامِلَيْنِ؛ مَا السَّبَبُ فِي هَذِهِ الْمُدَّةِ الطَّوِيلَةِ؟',
        voice: 'marin',
        instructions: 'Delivery: Thrilling wildlife riddle.'
    },
    {
        id: 'quiz_q7',
        input: 'هَلْ تَحْتَاجُ صِغَارُ الضَّفْدَعِ أُمَّهَا لِتُعَلِّمَهَا السِّبَاحَةَ وَصَيْدَ الْغِذَاءِ فِي الْمَاءِ؟',
        voice: 'marin',
        // The user's exact theatrical prompt!
        instructions: 'Delivery: Exaggerated and theatrical, with dramatic pauses, sudden outbursts, and gleeful cackling.\nVoice: High-energy, eccentric, enthusiastic.\nPronunciation: Sharp and expressive Arabic pronunciation.'
    }
];

async function generateAudio(item) {
    const filePath = path.join(OUTPUT_DIR, `${item.id}.mp3`);
    if (fs.existsSync(filePath)) {
        console.log(`⏩ [موجود مسبقاً] ${item.id}.mp3`);
        return;
    }

    console.log(`🎙️ جاري توليد: ${item.id}.mp3 ...`);

    // Try gpt-4o-mini-tts first, fallback to tts-1
    const models = ['gpt-4o-mini-tts', 'tts-1'];
    let lastError = null;

    for (const model of models) {
        try {
            const bodyPayload = {
                model,
                voice: item.voice || 'marin',
                input: item.input
            };

            // gpt-4o-mini-tts supports instructions
            if (model === 'gpt-4o-mini-tts' && item.instructions) {
                bodyPayload.instructions = item.instructions;
            }

            const res = await fetch('https://api.openai.com/v1/audio/speech', {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${apiKey}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(bodyPayload)
            });

            if (!res.ok) {
                const errText = await res.text();
                throw new Error(`HTTP ${res.status}: ${errText}`);
            }

            const buffer = Buffer.from(await res.arrayBuffer());
            fs.writeFileSync(filePath, buffer);
            console.log(`✅ تم الحفظ بنجاح: ${filePath} (${(buffer.length / 1024).toFixed(1)} KB) [Model: ${model}]`);
            return;
        } catch (err) {
            lastError = err;
            // If model is gpt-4o-mini-tts and failed, attempt tts-1 fallback
            if (model === 'gpt-4o-mini-tts') {
                console.log(`⚠️ تعذر استخدام gpt-4o-mini-tts (${err.message}). المحاولة بنموذج tts-1...`);
            }
        }
    }

    console.error(`❌ فشل توليد ${item.id}:`, lastError.message);
}

async function run() {
    console.log('🚀 بدء توليد أصوات واحة العلوم لميرنا عبر OpenAI...');
    console.log(`📁 مجلد الحفظ: ${OUTPUT_DIR}\n`);

    for (let i = 0; i < AUDIO_MANIFEST.length; i++) {
        const item = AUDIO_MANIFEST[i];
        console.log(`[${i + 1}/${AUDIO_MANIFEST.length}] معالجة: ${item.id}`);
        await generateAudio(item);
        // Small rate limit delay
        await new Promise(r => setTimeout(r, 600));
    }

    console.log('\n🎉 اكتمل التوليد بنجاح! يمكن للتطبيق الآن استخدام الملفات الصوتية الحقيقية مباشرة.');
}

run();
