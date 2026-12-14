const $=q=>document.querySelector(q), el=(tag,t='')=>{let e=document.createElement(tag);e.textContent=t;return e};
const ik=location.pathname.includes('ilangkural'),name=ik?'IlangKural':'Bhagavad Gītā',fallback=ik?'1.1':'2.47';
const dialog=$('dialog'),box=$('#content'),stage=$('#stage'),anim=$('#play');
const book=ik&&!/^#\d/.test(location.hash),pairs=[["1.1", "13.31", "Many lives unfold from one source. Where do you sense that kinship?", "ஒரே மூலத்திலிருந்து பல உயிர்கள் தோன்றுகின்றன. அந்த உறவை எங்கே உணர்கிறீர்கள்?"], ["1.2", "10.11", "What can grace illuminate that cleverness alone leaves dark?", "அறிவுச் சாமர்த்தியத்தால் விளங்காத எதை அருள் தெளிவாக்குகிறது?"], ["1.3", "6.19", "Picture a lamp sheltered from wind. What would shelter your attention?", "காற்றில்லா இடத்தில் ஒரு விளக்கு. உங்கள் கவனத்துக்கு எது அரணாகும்?"], ["1.4", "18.61", "Where would you look for Krishna if you began with your own heart?", "உங்கள் இதயத்திலிருந்து தொடங்கினால் கிருஷ்ணரை எங்கே தேடுவீர்கள்?"], ["1.5", "3.38", "Smoke hides a flame. Which longing clouds your judgment?", "புகை தீயை மறைக்கிறது. எந்த ஆசை உங்கள் தெளிவை மறைக்கிறது?"], ["1.6", "6.20", "As thought grows quiet, what does the Self come to see?", "எண்ணங்கள் அடங்கும்போது ஆத்மா எதைக் காண்கிறது?"], ["1.7", "6.21", "Can a joy beyond the senses be recognised without being seen?", "புலன்களைக் கடந்த இன்பத்தைக் காணாமலே உணர முடியுமா?"], ["1.8", "6.18", "Can even the wish for stillness keep the mind busy?", "அமைதிக்கான ஆசையும் மனதை அலைக்கழிக்குமா?"], ["1.9", "13.16", "Near and far, within and beyond. Where does your search begin?", "அருகிலும் தொலைவிலும், உள்ளும் புறமும். உங்கள் தேடல் எங்கே தொடங்குகிறது?"], ["1.10", "13.18", "What makes light itself knowable? Follow that question into the heart.", "ஒளியையே அறியச் செய்வது எது? அந்தக் கேள்வியுடன் இதயத்துள் செல்லுங்கள்."], ["2.1", "2.69", "What might an inwardly awake person notice that a busy world misses?", "பரபரப்பான உலகம் கவனிக்காத எதை அகத்தில் விழித்தவர் காண்பார்?"], ["2.2", "2.67", "One wandering sense can steer a life. What steered your day?", "ஒரு புலன் அலைந்தாலும் பாதை மாறலாம். இன்று உங்களை வழிநடத்தியது எது?"], ["2.3", "5.16", "When understanding dawns, which mistaken image falls away?", "தெளிவு பிறக்கும்போது எந்தத் தவறான தோற்றம் மறைகிறது?"], ["2.4", "3.27", "When you say I did this, whose unseen work disappears?", "நான் செய்தேன் எனும்போது யாருடைய உழைப்பு மறைந்துவிடுகிறது?"], ["2.5", "13.2", "The body is a field. Who knows what moves within it?", "உடல் ஒரு களம். அதில் நிகழ்வதை அறிவது யார்?"], ["2.6", "2.71", "Notice the peace of loosening one claim of ownership.", "ஒன்றை என்னுடையது எனப் பிடித்திருப்பதை விடும்போது எழும் அமைதியைக் கவனியுங்கள்."], ["2.7", "6.10", "What can solitude teach when there is nobody to impress?", "யாரையும் கவர வேண்டாத தனிமை என்ன கற்றுத் தருகிறது?"], ["2.8", "6.24", "Trace a craving back to the picture you built in your mind.", "ஓர் ஆசையைப் பின்தொடர்ந்து மனம் வரைந்த காட்சியைப் பாருங்கள்."], ["2.9", "13.23", "A thought passes. Does the witness pass with it?", "ஓர் எண்ணம் கடக்கிறது. அதைக் காணும் சாட்சியும் கடந்துவிடுகிறதா?"], ["2.10", "13.3", "What changes if the knower in every field is one?", "ஒவ்வொரு களத்திலும் அறிவது ஒருவரே எனில் என்ன மாறும்?"], ["3.1", "14.7", "How does the need to keep achieving become a bond?", "சாதித்துக்கொண்டே இருக்க வேண்டும் என்ற தேவை எப்படிப் பிணைப்பாகிறது?"], ["3.2", "12.13", "Can care grow deeper when possession loosens?", "உரிமை கொண்டாடுவது குறைந்தால் அக்கறை ஆழமாகுமா?"], ["3.3", "3.9", "Which task could you turn into an offering today?", "இன்று எந்த வேலையை அர்ப்பணிப்பாக மாற்றலாம்?"], ["3.4", "2.22", "As clothes wear out, what endures through a change of body?", "ஆடை பழுதடைவதுபோல் உடல் மாறும்போது நிலைப்பது எது?"], ["3.5", "5.21", "What joy remains when the thing you enjoyed is gone?", "மகிழ்ச்சி தந்த பொருள் அகன்ற பின்னும் எந்த இன்பம் நிலைக்கிறது?"], ["3.6", "4.20", "The work is finished. Are you still waiting for its reward?", "வேலை முடிந்தது. மனம் இன்னும் பலனை எதிர்பார்க்கிறதா?"], ["3.7", "5.12", "What weight lifts when you release the fruit of effort?", "முயற்சியின் பலனை விட்டுவிடும்போது எந்தச் சுமை குறைகிறது?"], ["3.8", "2.71", "If you set down the word mine, what are you afraid of losing?", "என்னுடையது என்பதை விட்டால் எதை இழக்க அஞ்சுகிறீர்கள்?"], ["3.9", "9.22", "How does trust in Krishna change the way you carry uncertainty?", "கிருஷ்ணரிடம் உள்ள நம்பிக்கை நிச்சயமின்மையைத் தாங்க எப்படி உதவுகிறது?"], ["3.10", "6.35", "Practice brings us back. What does detachment let us leave behind?", "பயிற்சி நம்மை மீண்டும் அழைக்கிறது. பற்றின்மை எதை விட்டுச் செல்ல உதவுகிறது?"], ["4.1", "17.16", "Can silence become a discipline of the heart as well as the tongue?", "மௌனம் நாவுடன் மனதுக்கும் தவமாக முடியுமா?"], ["4.2", "17.15", "What would a promise sound like if every word had to be true and useful?", "ஒவ்வொரு சொல்லும் உண்மையும் பயனும் கொண்டால் உங்கள் வாக்குறுதி எப்படி இருக்கும்?"], ["4.3", "12.13", "Does your quiet make more room for someone else’s pain?", "உங்கள் அமைதி பிறரின் வலியை உணர இடமளிக்கிறதா?"], ["4.4", "15.15", "When a forgotten truth returns, what does Krishna say of memory?", "மறந்த உண்மை மீண்டும் நினைவுக்கு வரும்போது நினைவின் மூலமாகக் கிருஷ்ணர் எதைக் கூறுகிறார்?"], ["4.5", "5.24", "Where does someone at peace find their light?", "அமைதி பெற்றவர் தம் ஒளியை எங்கே காண்கிறார்?"], ["4.6", "16.1", "What fear would you face to keep your heart clear?", "உள்ளம் தூய்மையாக இருக்க எந்த அச்சத்தை எதிர்கொள்வீர்கள்?"], ["4.7", "10.38", "Why might Krishna name silence among the things most carefully kept?", "காக்கப்படும் இரகசியங்களுடன் மௌனத்தைக் கிருஷ்ணர் ஏன் இணைக்கிறார்?"], ["4.8", "15.1", "The tree has roots above. What nourishes the virtues others see?", "வேர்கள் மேலிருக்கும் மரம். பிறர் காணும் நற்பண்புகளுக்கு ஊட்டம் தருவது எது?"], ["4.9", "9.18", "What would you do differently with the Lord as witness?", "இறைவன் சாட்சியாக இருக்கிறார் என்ற உணர்வில் எதை வேறுவிதமாகச் செய்வீர்கள்?"], ["4.10", "2.16", "How do you distinguish what endures from what only appears to last?", "நிலையானதையும் நிலைப்பதுபோல் தோன்றுவதையும் எப்படி வேறுபடுத்துவீர்கள்?"], ["5.1", "9.27", "Gather one meal, one gift and one task into an offering to Krishna.", "ஓர் உணவு, ஒரு கொடை, ஒரு செயல். மூன்றையும் கிருஷ்ணருக்கு அர்ப்பணியுங்கள்."], ["5.2", "18.38", "When does a sweet beginning leave a bitter cost?", "இனிய தொடக்கம் எப்போது கசப்பான விளைவைத் தருகிறது?"], ["5.3", "18.46", "How might tending to your ordinary work become worship?", "அன்றாடப் பணியை அக்கறையுடன் செய்வதே வழிபாடாக முடியுமா?"], ["5.4", "10.11", "Where does compassion enter the work of clearing confusion?", "குழப்பத்தை நீக்கும் பணியில் கருணைக்கு என்ன இடம்?"], ["5.5", "5.10", "Water slips from a lotus leaf. What can slip from your work?", "தாமரை இலையில் நீர் ஒட்டுவதில்லை. உங்கள் செயலில் எது ஒட்டாமல் போகலாம்?"], ["5.6", "2.70", "Rivers enter the ocean. Can a desire arrive without carrying you away?", "கடலில் ஆறுகள் கலக்கின்றன. ஆசை வந்தாலும் அதில் அடித்துச் செல்லப்படாமல் இருக்க முடியுமா?"], ["5.7", "4.19", "What does the fire of knowledge change about the work you begin?", "ஞானத்தின் நெருப்பு நீங்கள் தொடங்கும் செயலை எப்படி மாற்றுகிறது?"], ["5.8", "2.48", "Can you give equal care to the work after victory and after defeat?", "வெற்றிக்குப் பிறகும் தோல்விக்குப் பிறகும் ஒரே அக்கறையுடன் உழைக்க முடியுமா?"], ["5.9", "12.7", "Who reaches down to lift the devotee from the ocean of mortality?", "மரணக் கடலிலிருந்து பக்தரைக் கரையேற்றுவது யார்?"], ["5.10", "18.66", "What burden are you ready to bring to Krishna for shelter?", "எந்தச் சுமையுடன் கிருஷ்ணரைச் சரணடைய விரும்புகிறீர்கள்?"], ["6.1", "6.10", "Whose expectations grow quiet when you sit alone?", "தனியே அமரும்போது யாருடைய எதிர்பார்ப்புகள் அமைதியாகின்றன?"], ["6.2", "5.27", "Notice the meeting of outward attention and inward breath.", "புறக் கவனமும் உள்வரும் மூச்சும் சந்திக்கும் தருணத்தைக் கவனியுங்கள்."], ["6.3", "6.27", "What kind of happiness becomes audible when restlessness settles?", "மன அலைச்சல் அடங்கும்போது எத்தகைய இன்பம் புலப்படுகிறது?"], ["6.4", "6.34", "Arjuna compares the mind to wind. When did it feel like that today?", "மனத்தைக் காற்றுடன் ஒப்பிடுகிறான் அர்ஜுனன். இன்று எப்போது அப்படி உணர்ந்தீர்கள்?"], ["6.5", "13.14", "Where might you recognise divine presence in ordinary hands at work?", "உழைக்கும் கரங்களில் தெய்வத்தின் இருப்பை எங்கே உணர்கிறீர்கள்?"], ["6.6", "6.26", "When memory or anticipation pulls you away, what helps you return?", "நினைவோ எதிர்பார்ப்போ இழுத்துச் செல்லும்போது திரும்பி வர எது உதவுகிறது?"], ["6.7", "8.7", "Which moment of work can also become remembrance?", "பணியின் எந்தத் தருணம் இறைநினைவாகவும் மலரலாம்?"], ["6.8", "6.25", "What becomes possible if stillness comes little by little?", "அமைதி சிறிது சிறிதாக வந்தால் எது சாத்தியமாகும்?"], ["6.9", "18.53", "Which softens first when pride loosens, your voice or your judgment?", "செருக்கு குறையும்போது முதலில் மென்மையாவது குரலா, மதிப்பீடா?"], ["6.10", "10.32", "Of all that you study, what helps you know the one studying?", "நீங்கள் கற்பவற்றில் கற்பவரையே அறிய உதவுவது எது?"], ["7.1", "12.13", "How does compassion change the first word you say to a stranger?", "கருணை ஓர் அந்நியரிடம் பேசும் முதல் சொல்லை எப்படி மாற்றுகிறது?"], ["7.2", "16.2", "When anger rises, which matters more, winning or refusing to wound?", "கோபம் எழும்போது வெல்வதா, காயப்படுத்தாமல் இருப்பதா முக்கியம்?"], ["7.3", "17.15", "Can the truth reach someone more deeply when spoken gently?", "மென்மையாகச் சொல்லும் உண்மை இன்னும் ஆழமாகச் சென்றடையுமா?"], ["7.4", "17.16", "What space does silence give you before a hurried reply?", "அவசரப் பதிலுக்கு முன் மௌனம் தரும் இடைவெளி எதற்கு உதவும்?"], ["7.5", "17.15", "Which helpful word might still be growing in someone long after you spoke?", "நீங்கள் சொன்ன எந்த நற்சொல் இன்றும் ஒருவருள் வளர்ந்துகொண்டிருக்கலாம்?"], ["7.6", "2.63", "What slips from memory when anger takes over a conversation?", "உரையாடலைக் கோபம் ஆளும்போது எது நினைவிலிருந்து நழுவுகிறது?"], ["7.7", "10.25", "What does the repeated sound of a prayer awaken in you?", "மீண்டும் மீண்டும் ஒலிக்கும் பிரார்த்தனை உங்களுள் எதை எழுப்புகிறது?"], ["7.8", "12.19", "How does silence steady you when praise turns to blame?", "புகழ்ச்சி பழியாக மாறும்போது மௌனம் எப்படி உறுதி தருகிறது?"], ["7.9", "3.21", "What will others learn by watching whether your actions honour your words?", "சொல்லைக் காப்பதில் உங்கள் செயலைப் பார்த்துப் பிறர் என்ன கற்பார்கள்?"], ["7.10", "8.13", "As many words fall quiet, what does the sound of Om recall?", "பல சொற்கள் அடங்கும்போது ஓம் என்னும் ஒலி எதை நினைவூட்டுகிறது?"], ["8.1", "8.20", "What remains when the world of visible forms dissolves?", "காணும் உருவங்கள் மறையும்போது எது நிலைக்கிறது?"], ["8.2", "5.28", "What freedom could begin as fear, desire and anger loosen?", "அச்சமும் ஆசையும் கோபமும் தளரும்போது என்ன விடுதலை பிறக்கும்?"], ["8.3", "2.65", "As the heart grows calm, what becomes easier to discern?", "உள்ளம் அமைதியடையும்போது எதைத் தெளிவாக உணர முடிகிறது?"], ["8.4", "2.56", "Can sorrow move through you without uprooting your steadiness?", "மனவுறுதியை வேரோடு சாய்க்காமல் துயரம் உங்களைக் கடந்து செல்ல முடியுமா?"], ["8.5", "12.7", "A river travels by its own current. Where in this passage does help come from?", "ஆறு தன் ஓட்டத்தில் செல்கிறது. இந்தப் பாடலில் உதவி எங்கிருந்து வருகிறது?"], ["8.6", "12.8", "What changes when thought and understanding turn together toward Krishna?", "மனமும் அறிவும் ஒன்றாகக் கிருஷ்ணரை நோக்கும்போது என்ன மாறுகிறது?"], ["8.7", "6.22", "Which inner discovery could change the value of everything else?", "எந்த அகக் கண்டுபிடிப்பு மற்ற அனைத்தின் மதிப்பையும் மாற்றக்கூடும்?"], ["8.8", "8.21", "How does a lasting home differ from a place that time can take away?", "காலம் பறிக்கக்கூடிய இடத்திலிருந்து நிலையான இருப்பிடம் எப்படி வேறுபடுகிறது?"], ["8.9", "6.29", "What does it mean to see oneself in others and others in oneself?", "பிறரில் தன்னையும் தன்னுள் பிறரையும் காண்பதன் பொருள் என்ன?"], ["8.10", "15.6", "Which destination does Krishna describe as a journey without return?", "எங்கிருந்து மீண்டும் திரும்புவதில்லை என்று கிருஷ்ணர் கூறுகிறார்?"], ["9.1", "4.10", "How might knowledge loosen fear and anger together?", "ஞானம் அச்சத்தையும் கோபத்தையும் எப்படி ஒருசேரத் தளர்த்தும்?"], ["9.2", "3.39", "Have you known a desire that grew each time you fed it?", "நிறைவேற்றும் ஒவ்வொரு முறையும் வளர்ந்த ஆசையை அறிந்திருக்கிறீர்களா?"], ["9.3", "6.35", "What small repeated effort could turn the current of your mind?", "எந்தச் சிறிய தொடர் முயற்சி மனத்தின் ஓட்டத்தை மாற்றும்?"], ["9.4", "16.21", "What happens when wanting, anger and greed share a doorway?", "ஆசையும் கோபமும் பேராசையும் ஒரே வாசலில் சந்தித்தால் என்ன நிகழும்?"], ["9.5", "2.14", "What helps you endure a difficult season while it passes?", "கடினமான காலம் கடக்கும்வரை தாங்கிக்கொள்ள எது உதவுகிறது?"], ["9.6", "18.53", "What can you see in another person when pride no longer blocks the view?", "செருக்கு பார்வையை மறைக்காதபோது பிறரிடம் எதைக் காண்கிறீர்கள்?"], ["9.7", "5.15", "What is already present beneath the confusion that conceals knowledge?", "அறிவை மறைக்கும் மயக்கத்தின் கீழ் ஏற்கெனவே இருப்பது எது?"], ["9.8", "4.38", "Why might clarity take time even when we long for it now?", "இப்போதே ஏங்கினாலும் தெளிவு பெற ஏன் காலம் தேவைப்படலாம்?"], ["9.9", "10.11", "Who lights the lamp within when darkness feels deepest?", "இருள் அடர்ந்திருக்கும்போது அகத்தில் விளக்கேற்றுவது யார்?"], ["9.10", "3.42", "Beyond the senses and mind, where does this inward journey lead?", "புலன்களையும் மனதையும் கடந்து இந்த அகப்பயணம் எங்கே செல்கிறது?"], ["10.1", "3.9", "When does ordinary labour become yajña, a sacred offering?", "அன்றாட உழைப்பு எப்போது யாகமாக, புனித அர்ப்பணிப்பாக மாறுகிறது?"], ["10.2", "3.35", "How do you recognise your own duty among so many worthy paths?", "பல நல்ல வழிகளில் உங்களுக்குரிய கடமையை எப்படி அறிகிறீர்கள்?"], ["10.3", "6.22", "What kind of rootedness can hold through deep sorrow?", "ஆழ்ந்த துயரத்திலும் எத்தகைய உறுதி தாங்கி நிற்கும்?"], ["10.4", "6.5", "When does the very thing that holds you steady begin to hold you back?", "தாங்கி நிற்கும் ஒன்றே எப்போது உங்களைத் தடுக்கத் தொடங்குகிறது?"], ["10.5", "18.26", "Can courage and effort remain steady when success is uncertain?", "வெற்றி உறுதியில்லாதபோதும் துணிவும் முயற்சியும் நிலைக்குமா?"], ["10.6", "18.33", "What steadies mind, breath and senses when the world feels unsettled?", "உலகம் கலங்கும்போது மனம், மூச்சு, புலன்களை நிலைநிறுத்துவது எது?"], ["10.7", "5.25", "How might inward peace become concern for the welfare of all?", "அக அமைதி எப்படி எல்லா உயிர்களின் நலனிலும் அக்கறையாக மலரும்?"], ["10.8", "18.46", "What would change if the work of your hands were worship?", "உங்கள் கரங்களின் பணியே வழிபாடு என்றால் என்ன மாறும்?"], ["10.9", "18.58", "Where does trust belong when you cannot see beyond the next obstacle?", "அடுத்த தடைக்கு அப்பால் காண முடியாதபோது நம்பிக்கைக்கு என்ன இடம்?"], ["10.10", "10.32", "What joins the beginning, middle and end of a life?", "வாழ்வின் தொடக்கம், நடுவு, முடிவு இவற்றை இணைப்பது எது?"], ["11.1", "5.16", "Which shadow lifts when knowledge begins to shine?", "ஞானம் ஒளிரத் தொடங்கும்போது எந்த நிழல் விலகுகிறது?"], ["11.2", "6.32", "Whose happiness would you protect as carefully as your own?", "யாருடைய மகிழ்ச்சியை உங்களுடையதைப் போலப் பாதுகாப்பீர்கள்?"], ["11.3", "12.18", "Can you meet friend and opponent with the same steadiness?", "நண்பரையும் எதிரியையும் ஒரே மனநிலையில் சந்திக்க முடியுமா?"], ["11.4", "12.13", "What becomes of anger when you make room for forgiveness?", "மன்னிப்புக்கு இடம் தரும்போது கோபம் என்னவாகிறது?"], ["11.5", "10.22", "Why might a sung Veda speak to someone who hears harmony in the cosmos?", "பிரபஞ்சத்தில் இசையைக் கேட்பவரைப் பாடப்படும் வேதம் ஏன் ஈர்க்கிறது?"], ["11.6", "18.6", "After releasing attachment, which acts of care still ask to be done?", "பற்றை விட்ட பின்னும் எந்த அன்புச் செயல்களைச் செய்ய வேண்டியுள்ளது?"], ["11.7", "18.54", "How does the joy of unity change the way you regard every being?", "ஒன்றிப்பின் மகிழ்ச்சி ஒவ்வோர் உயிரையும் பார்க்கும் விதத்தை எப்படி மாற்றுகிறது?"], ["11.8", "11.16", "Arjuna cannot find an edge to the form before him. What happens to perspective?", "முன்னிருக்கும் உருவத்தின் எல்லையை அர்ஜுனனால் காண முடியவில்லை. பார்வை எப்படி மாறுகிறது?"], ["11.9", "13.28", "What would you do differently if you saw the same Lord in every life?", "எல்லா உயிரிலும் ஒரே இறைவனைக் கண்டால் எதை வேறுவிதமாகச் செய்வீர்கள்?"], ["11.10", "18.20", "Can you honour the differences between forms while seeing one life within them?", "வடிவங்களின் வேறுபாடுகளை மதித்தபடியே அவற்றுள் ஒருமையைக் காண முடியுமா?"]],titles=[["Light Within", "அகத்தின் ஒளி"], ["Self-Awareness", "தன்னை அறிதல்"], ["Detachment", "பற்றின்மை"], ["Inner Truth", "அக உண்மை"], ["Karma Yoga", "கர்ம யோகம்"], ["Mindfulness", "விழிப்புணர்வு"], ["Speech with Compassion", "கருணை மொழி"], ["Eternal Union", "நித்திய ஒன்றிப்பு"], ["The Inner Fire", "அக நெருப்பு"], ["Living Dharma", "தர்ம வாழ்வு"], ["The Cosmic Vision", "பிரபஞ்ச தரிசனம்"]];let edition;
// Original prompts. Coordinates belong only to this experience.
const themes=(ik?[
 ['Listening','What did someone leave unsaid today?'],
 ['Kind words','Which sentence could you soften without losing its meaning?'],
 ['Gratitude','Whose quiet work made your day easier?'],
 ['Friendship','When did a friend tell you a difficult truth?'],
 ['Patience','Which conversation deserves more time?'],
 ['Generosity','What could you share without expecting thanks?'],
 ['Fairness','Whose voice is missing from the decision?'],
 ['Restraint','When might a pause be kinder than a reply?'],
 ['Courage','Who could use your support in a difficult room?'],
 ['Learning','What did a younger person teach you?'],
 ['Care','What small promise do you want to keep?']
]:['Arjuna’s sorrow','Wisdom and action','The path of action','Knowledge and sacrifice','Renunciation','Meditation','Knowing the divine','The imperishable','The royal secret','Divine manifestations','The universal form','Devotion','The field and its knower','Three qualities','The supreme person','Two dispositions','Three kinds of faith','Freedom and release']);
const unit=ik?'reflection':'verse',section=ik?'theme':'chapter';
const readings=[
 [
  "1.28",
  "6.32",
  "Whose pain counts?",
  "Arjuna recognises his own family across the field. The later teaching asks him to recognise another’s joy and suffering as intimately as his own."
 ],
 [
  "1.47",
  "18.73",
  "A decision regained",
  "Read the silence of a man who has put down his bow beside his final answer. What has changed in the way he chooses?"
 ],
 [
  "2.7",
  "4.34",
  "How to ask for guidance",
  "Arjuna admits that he has lost his bearings. Krishna later places inquiry alongside humility and service in the life of a student."
 ],
 [
  "2.7",
  "18.63",
  "Who decides?",
  "Arjuna asks to be told what to do. Near the end Krishna returns the choice to him, asking him to reflect on everything he has heard."
 ],
 [
  "2.20",
  "13.2",
  "Body and witness",
  "What could endure when the body changes? The image of a field and its knower gives the question a new shape."
 ],
 [
  "2.47",
  "3.20",
  "Who benefits from our work?",
  "Krishna asks Arjuna to loosen his claim on the reward. The example of Janaka gives him a reason to keep acting for the welfare of others."
 ],
 [
  "2.47",
  "2.48",
  "Meeting both outcomes",
  "What does freedom from the fruit of action feel like? The next verse names the balance that can survive success and failure."
 ],
 [
  "2.47",
  "18.11",
  "What can we give up?",
  "The closing chapter returns to a tension in the early teaching. An embodied person must still act. What remains possible is to release the claim on the result."
 ],
 [
  "2.48",
  "14.23",
  "Watching change",
  "Balance in success and failure becomes a way of watching the forces of nature move through us without being swept along."
 ],
 [
  "2.55",
  "2.70",
  "The ocean and desire",
  "The ocean receives rivers and keeps its level. How does that image change what you hear in the call to give up desire?"
 ],
 [
  "2.62",
  "2.63",
  "Before anger takes hold",
  "Trace the sequence from lingering attention to attachment and anger, then watch what anger does to memory and judgment."
 ],
 [
  "2.62",
  "6.26",
  "A moment to return",
  "One passage follows attention as it hardens into attachment. The other offers a practice for the moment you notice the mind wandering."
 ],
 [
  "2.63",
  "16.21",
  "The cost of anger",
  "The earlier account of clouded judgment helps explain why anger later stands beside craving and greed at a dangerous threshold."
 ],
 [
  "3.5",
  "4.18",
  "Stillness in action",
  "If nobody can remain completely inactive, what might it mean for the wise to recognise stillness in the middle of doing?"
 ],
 [
  "3.19",
  "5.10",
  "The lotus leaf",
  "An instruction becomes an image. A lotus leaf touches water without holding it, just as a person can work without clinging to the outcome."
 ],
 [
  "3.20",
  "3.21",
  "The example we set",
  "Janaka’s example opens a second question about responsibility. Who learns how to act by watching us?"
 ],
 [
  "3.30",
  "9.27",
  "An ordinary offering",
  "The invitation to entrust action to Krishna reaches into the smallest parts of the day, even the food we eat."
 ],
 [
  "3.35",
  "18.47",
  "Another person’s path",
  "The closing teaching repeats a difficult preference for imperfect work of one’s own. What does it add by speaking of one’s nature?"
 ],
 [
  "4.34",
  "13.8",
  "A student’s character",
  "The teacher and the act of inquiry come into focus again when humility and service appear among the qualities of knowledge."
 ],
 [
  "4.38",
  "7.19",
  "The long work of wisdom",
  "One passage lets wisdom ripen within a person over time. The other stretches that horizon across births and asks what wisdom finally recognises."
 ],
 [
  "5.18",
  "13.28",
  "A gaze that sees equally",
  "The sage looks across differences of rank and species. The later verse asks what endures equally in every perishable being."
 ],
 [
  "5.25",
  "12.13",
  "Care beyond the self",
  "Concern for the welfare of all takes a personal form in the devotee who meets living beings with friendship and compassion."
 ],
 [
  "6.26",
  "6.35",
  "Beginning again",
  "Krishna acknowledges how restless the mind can be. Returning again and again gives practical meaning to his counsel about practice and detachment."
 ],
 [
  "6.35",
  "12.9",
  "When attention slips",
  "The difficulty of keeping the mind steady returns in the teaching on devotion. Repeated practice gives someone who struggles a place to begin."
 ],
 [
  "6.47",
  "14.26",
  "Devotion and freedom",
  "Why give devotion such a central place in meditation? A later teaching connects service to Krishna with freedom from the three qualities of nature."
 ],
 [
  "7.7",
  "10.20",
  "Thread and heart",
  "One image holds a string of pearls together. The other places Krishna in each heart. Consider how each image brings unity into view."
 ],
 [
  "8.6",
  "8.7",
  "A lifetime of remembering",
  "Concern about the final thought leads to a practice for every day. What we repeatedly turn toward may shape what comes to mind at the end."
 ],
 [
  "8.7",
  "3.30",
  "Remembering while acting",
  "Both teachings meet Arjuna in the midst of responsibility. How might dedicating a task change the attention we bring to it?"
 ],
 [
  "9.26",
  "17.20",
  "The value of a gift",
  "A leaf can be enough when offered with devotion. The account of generosity asks what we expect back from a person who receives our gift."
 ],
 [
  "9.26",
  "9.27",
  "From a flower to a day",
  "The simple gift of a flower opens into a larger invitation. What would it mean to offer the whole day with the same care?"
 ],
 [
  "10.20",
  "15.15",
  "Within the heart",
  "The presence described in every being becomes intimate in the later verse, reaching into acts of remembering and knowing."
 ],
 [
  "10.41",
  "11.8",
  "The limits of sight",
  "A glimpse of splendour in the world prepares Arjuna for a vision that even his ordinary eyes cannot receive."
 ],
 [
  "11.45",
  "11.54",
  "Awe and intimacy",
  "Arjuna feels delight and fear together. What does devotion offer someone who has seen more than they can bear?"
 ],
 [
  "11.55",
  "12.13",
  "Living after the vision",
  "The vision closes with a call to live without enmity. The next chapter gives that life a recognisable face in friendship and compassion."
 ],
 [
  "12.8",
  "12.9",
  "A second way in",
  "The invitation to rest the mind in Krishna is followed by a gentler possibility for anyone who finds that difficult."
 ],
 [
  "13.28",
  "13.29",
  "What follows from seeing?",
  "Seeing the same presence everywhere carries an ethical consequence. What happens to the impulse to harm when separation weakens?"
 ],
 [
  "14.22",
  "14.23",
  "Giving a mood room",
  "Notice the difference between resisting a passing state and watching it move. These verses explore that distinction together."
 ],
 [
  "15.7",
  "13.2",
  "Who experiences the world?",
  "Read the image of the knower of the field beside the account of the enduring self gathering the senses and mind."
 ],
 [
  "16.2",
  "17.15",
  "When truth might hurt",
  "Truthfulness and harmlessness appear together as virtues. The discipline of speech asks how a single sentence might honour both."
 ],
 [
  "17.20",
  "2.47",
  "Giving without a claim",
  "A gift to someone who cannot repay us offers a concrete test of what it means to let go of the fruit of action."
 ],
 [
  "18.46",
  "18.66",
  "Duty and surrender",
  "Krishna describes one’s own work as worship, then calls Arjuna to seek refuge in him alone. How do you hold these two invitations together?"
 ],
 [
  "18.63",
  "18.73",
  "Freedom to answer",
  "After being invited to reflect and choose, Arjuna speaks in his own voice. Listen for the place he gives both understanding and grace."
 ]
];
const invitations=[
 ['When did you last listen without preparing an answer?', 'Ask someone to finish a thought you interrupted.'],
 ['Which difficult truth would you want a friend to tell you gently?', 'Try saying the same thing again, this time without blame.'],
 ['What work do you only notice when it goes undone?', 'Thank someone for one detail they might think you missed.'],
 ['Have you ever mistaken agreement for loyalty?', 'Call a friend whose last message deserves more than a quick reply.'],
 ['When has someone given you time to find your words?', 'Leave room for a pause before asking your next question.'],
 ['Which gift has stayed with you long after you used it?', 'Offer an hour of your time and let the other person choose how to spend it.'],
 ['Who carries the cost of the easiest solution?', 'Ask the person most affected what a fair outcome would look like.'],
 ['What did you learn the last time you chose to wait?', 'Read your reply once through the eyes of the person receiving it.'],
 ['Whose quiet courage made a difficult moment easier for you?', 'Say one thing in support of someone who is speaking alone.'],
 ['Which question changed a belief you had held for years?', 'Ask someone to show you a skill they make look easy.'],
 ['When did a small gesture mean more than advice?', 'Remember one detail someone shared and ask about it today.']
];
function connect(){
 const skip=new Set('which their those there shall these would having should among before behold speak where arjuna krishna mayest verily therefore himself himself without being ought called every through nothing though blessed again might other whose himself become stand indeed mighty greater always never knowest knoweth thereby hence forth alone'.split(' '));
 const index=new Map();
 rows.forEach((r,i)=>{
   r.words=ik?[r.theme]:[...new Set(r.en.toLowerCase().match(/[a-zâîûêôñç]{5,}/g)||[])].filter(w=>!skip.has(w));
   for(const w of r.words){if(!index.has(w))index.set(w,[]);index.get(w).push(i)}
 });
 rows.forEach((r,i)=>{
  const hits=new Map();
  for(const w of r.words)for(const j of index.get(w)){
    if(j===i||(!ik&&r.ref.split('.')[0]===rows[j].ref.split('.')[0]))continue;
    if(!hits.has(j))hits.set(j,{j,score:0,terms:[]});
    const e=hits.get(j);e.score+=1/Math.sqrt(index.get(w).length);e.terms.push(w)
  }
  r.edges=[...hits.values()].sort((a,b)=>b.score-a.score||((a.j-i+rows.length)%rows.length)-((b.j-i+rows.length)%rows.length)).slice(0,4);
  if(!r.edges.length)r.edges=[{j:i===rows.length-1?i-1:i+1,terms:['reading order']}]
 })
}
function weave(){
 if(ik)return;
 const byRef=new Map(rows.map((r,i)=>[r.ref,i]));
 const anchors=new Map();
 for(const [a,b,title,note] of readings){
   for(const [from,to] of [[a,b],[b,a]]){
     const r=rows[byRef.get(from)];
     (r.guides??=[]).push({j:byRef.get(to),title,note});
     if(!anchors.has(parseInt(from)))anchors.set(parseInt(from),byRef.get(from))
   }
 }
 for(const r of rows){
   const j=anchors.get(parseInt(r.ref));
   const primary=r.guides||[{j,title:rows[j].guides[0].title,note:'Begin a paired reading in this chapter at '+rows[j].ref+'.',entry:true}];
   r.edges=primary.concat(r.edges.filter(e=>!primary.some(g=>g.j===e.j)).slice(0,2));
 }
}
function link(label,url){const a=el('a',label);a.href=url;a.target='_blank';a.rel='noopener noreferrer';return a}
const lenses=['Notice','Reconsider','Practise'];
let rows,chapters,pos=0,draw=()=>{},saved=new Set();
const storage=book?'kv-ik-book-1':ik?'kv-reflections-v1-ik':'kv-besant-1922';
function makeButton(text,fn){let b=el('button',text);b.onclick=fn;return b}
function show(title){box.lang='en';box.className='';$('#title').textContent=title;box.replaceChildren();dialog.showModal()}
$('#close').onclick=()=>dialog.close();
const pathNotes={
 "2.46": [
  "Water everywhere",
  "Krishna asks Arjuna to picture a pond when the whole land is covered in water. What happens to the value of a familiar source when understanding deepens?",
  "Remember a lesson that became clear only when you lived it.",
  "எங்கும் நீர்",
  "எங்கும் நீர் நிறைந்திருக்கும்போது ஒரு குளத்தின் பயன் என்ன என்று கிருஷ்ணர் அர்ஜுனனைச் சிந்திக்க வைக்கிறார். புரிதல் ஆழமாகும்போது பழகிய ஒன்றின் மதிப்பு எப்படி மாறுகிறது?",
  "வாழ்ந்து பார்த்த பிறகே புரிந்த ஒரு பாடத்தை நினைவுகூருங்கள்."
 ],
 "2.47": [
  "These hands are yours",
  "Krishna asks Arjuna to act without claiming the fruit. The last few words matter too. Uncertainty is no reason to leave the work undone.",
  "Think of one task you have been putting off. Give it ten minutes of wholehearted care.",
  "இந்தக் கரங்கள் உனக்கே",
  "பலனைத் தனக்குரியதாகக் கருதாமல் செயலாற்றச் சொல்கிறார் கிருஷ்ணர். செயலற்றிருப்பதிலும் பற்று வேண்டாம் என்கிறார். முடிவு தெரியாததால் முயற்சியைக் கைவிட வேண்டுமா?",
  "தள்ளிப்போட்ட ஒரு செயலை இன்று பத்து நிமிடங்கள் முழு மனதுடன் செய்யுங்கள்."
 ],
 "2.48": [
  "When the answer comes",
  "Success and failure can both pull us away from the work. Krishna calls the steadiness we practise in either moment yoga.",
  "Before opening a message you have been waiting for, take one quiet breath.",
  "பதில் வரும் வேளையில்",
  "வெற்றியும் தோல்வியும் நம் கவனத்தைச் சிதறடிக்கலாம். இரண்டிலும் மனம் சமநிலையில் இருப்பதையே யோகம் என்கிறார் கிருஷ்ணர்.",
  "காத்திருந்த செய்தியைத் திறக்கும் முன் மெதுவாக ஒரு மூச்சு விடுங்கள்."
 ],
 "3.30": [
  "An offering of effort",
  "In the midst of Arjuna’s struggle, Krishna asks him to offer every action to him. What would change if the work itself were a prayer?",
  "Before you begin, say softly, Krishna, I offer you this work.",
  "முயற்சியும் ஓர் அர்ப்பணிப்பு",
  "போர்க்களத்தில் நிற்கும் அர்ஜுனனிடம் தன் செயல்கள் அனைத்தையும் தனக்கு அர்ப்பணிக்கச் சொல்கிறார் கிருஷ்ணர். உங்கள் செயலே பிரார்த்தனையானால் என்ன மாறும்?",
  "தொடங்கும் முன், கிருஷ்ணா, இந்தச் செயல் உனக்கே என்று மனதுக்குள் சொல்லுங்கள்."
 ],
 "9.27": [
  "At the table",
  "Krishna speaks of what we eat, what we give and what we do. An ordinary meal can hold a whole prayer.",
  "As you serve a meal, remember the hands that brought it here. Offer your thanks to Krishna.",
  "உணவு பரிமாறும் நேரம்",
  "உண்பதையும் கொடுப்பதையும் செய்வதையும் தனக்கு அர்ப்பணிக்கச் சொல்கிறார் கிருஷ்ணர். ஓர் எளிய உணவும் பிரார்த்தனையாகலாம்.",
  "உணவைப் பரிமாறும்போது அது இங்கே வந்து சேர உதவிய கரங்களை நினையுங்கள். கிருஷ்ணருக்கு நன்றி சொல்லுங்கள்."
 ],
 "6.26": [
  "A thousand returns",
  "Krishna speaks of bringing the wandering mind back as often as it strays. Each time you notice, there is another chance to return.",
  "Read one line slowly. When your mind wanders, begin again with kindness.",
  "மீண்டும் மீண்டும்",
  "மனம் எத்தனை முறை அலைந்தாலும் அதை மீண்டும் ஆத்மாவில் நிலைநிறுத்தச் சொல்கிறார் கிருஷ்ணர். கவனம் சிதறியதை உணரும் தருணமே திரும்புவதற்கான வாய்ப்பு.",
  "ஒரு வரியை மெதுவாகப் படியுங்கள். மனம் அலைந்தால் கனிவுடன் மீண்டும் தொடங்குங்கள்."
 ],
 "8.7": [
  "In the middle of things",
  "Arjuna is asked to remember Krishna even as he faces his duty. Where in a busy day could that remembrance find a home?",
  "Choose a familiar sound, perhaps the kettle, as a gentle reminder to think of Krishna.",
  "செயலின் நடுவே",
  "தன் கடமையைச் செய்யும்போதே தன்னை நினைக்கச் சொல்கிறார் கிருஷ்ணர். பரபரப்பான நாளில் அந்த நினைவுக்கு எங்கே இடம் தரலாம்?",
  "தினமும் கேட்கும் ஓர் ஒலியைத் தேர்ந்தெடுங்கள். அதைக் கேட்கும்போது கிருஷ்ணரை நினையுங்கள்."
 ],
 "8.13": [
  "One syllable",
  "In a passage about the moment of leaving the body, Krishna brings the sound of Om together with remembrance of him.",
  "If you wish, sound Om gently once. Listen as it fades.",
  "ஓர் எழுத்து",
  "உயிர் உடலை விட்டுப் பிரியும் தருணத்தைப் பற்றிப் பேசும்போது ஓம் என்னும் ஒலியையும் தன் நினைவையும் இணைக்கிறார் கிருஷ்ணர்.",
  "விரும்பினால் ஓம் என்று ஒருமுறை மெதுவாகச் சொல்லுங்கள். ஒலி அடங்குவதைக் கேளுங்கள்."
 ],
 "2.20": [
  "What endures",
  "Krishna speaks to Arjuna of the Self that neither comes into birth nor dies with the body. Let the words sit alongside whatever you feel.",
  "If someone comes to mind, give yourself a moment to remember them.",
  "நிலைத்திருப்பது எது?",
  "பிறப்பும் இறப்பும் இல்லாத ஆத்மாவைப் பற்றி அர்ஜுனனிடம் பேசுகிறார் கிருஷ்ணர். உடல் அழியும்போதும் ஆத்மா அழிவதில்லை என்கிறார்.",
  "யாரேனும் நினைவுக்கு வந்தால் அவர்களை நினைக்க ஒரு கணம் ஒதுக்குங்கள்."
 ],
 "18.61": [
  "Within every heart",
  "Krishna tells Arjuna that the Lord dwells in the heart of every being. Even the person we find difficult is held within that thought.",
  "Before you answer someone, remember that they too carry a life you cannot entirely see.",
  "ஒவ்வோர் இதயத்திலும்",
  "எல்லா உயிர்களின் இதயத்திலும் இறைவன் உறைகிறார் என்று கிருஷ்ணர் அர்ஜுனனிடம் கூறுகிறார். நாம் புரிந்துகொள்ளச் சிரமப்படுபவரும் அதில் அடங்குகிறார்.",
  "பதில் சொல்லும் முன், அவருக்கும் நாம் அறியாத ஒரு வாழ்க்கை உண்டு என்பதை நினைவில் கொள்ளுங்கள்."
 ],
 "18.63": [
  "Room to choose",
  "After teaching Arjuna, Krishna leaves him space to reflect fully and choose. What becomes clearer when you let the question breathe?",
  "Name the choice in front of you. Who could help you see it more clearly?",
  "தேர்வு செய்யும் இடம்",
  "அறிவுரை வழங்கிய பின் முழுமையாகச் சிந்தித்துத் தானே முடிவெடுக்க அர்ஜுனனுக்கு இடம் தருகிறார் கிருஷ்ணர்.",
  "உங்கள் முன் இருக்கும் தேர்வு என்ன? அதைத் தெளிவாகப் பார்க்க யார் உதவ முடியும்?"
 ],
 "18.66": [
  "A place of refuge",
  "Krishna invites Arjuna to take refuge in him alone. You can bring a worry to Krishna even while you seek help with it.",
  "Open your hands. Name what you long to entrust to Krishna.",
  "சரணம்",
  "தன்னையே சரணடையுமாறு அர்ஜுனனை அழைக்கிறார் கிருஷ்ணர். கவலையைக் கிருஷ்ணரிடம் ஒப்படைக்கும்போதே பிறரின் உதவியையும் நாடலாம்.",
  "உங்கள் கரங்களைத் திறந்து கிருஷ்ணரிடம் ஒப்படைக்க விரும்புவதை மனதில் சொல்லுங்கள்."
 ],
 "18.73": [
  "Arjuna answers",
  "Now Arjuna speaks. He describes the return of clarity through Krishna’s grace and his readiness to act.",
  "With what you understand today, what is one loving step you can take?",
  "அர்ஜுனனின் பதில்",
  "இப்போது பேசுவது அர்ஜுனன். கிருஷ்ணரின் அருளால் மயக்கம் நீங்கித் தெளிவு பெற்றதையும் செயலாற்றத் தயாராக இருப்பதையும் கூறுகிறான்.",
  "இன்று உங்களுக்குக் கிடைத்த தெளிவோடு அன்புடன் எடுத்து வைக்கக்கூடிய ஓர் அடி எது?"
 ],
 "17.15": [
  "Words with care",
  "Krishna brings truth, gentleness and benefit together in the discipline of speech.",
  "Before answering in anger, pause. Can you keep what is true and leave out what would wound?",
  "கனிவான சொல்",
  "உண்மையும் இனிமையும் நன்மையும் பிறரைத் துன்புறுத்தாத பேச்சும் வாக்கின் தவம் என்கிறார் கிருஷ்ணர்.",
  "கோபத்தில் பதில் சொல்லும் முன் சற்று நிதானியுங்கள். உண்மையைச் சொல்லும்போது புண்படுத்தும் சொற்களைத் தவிர்க்க முடியுமா?"
 ],
 "2.62": [
  "Before anger",
  "When attention lingers, attachment can grow into desire and desire into anger.",
  "Before replying, pause and ask yourself what you were insisting must happen.",
  "கோபத்திற்கு முன்",
  "ஒரே பொருளைத் தொடர்ந்து நினைக்கும்போது பற்று உருவாகிறது. பற்றிலிருந்து ஆசையும் ஆசையிலிருந்து கோபமும் பிறக்கின்றன.",
  "பதில் சொல்லும் முன் சற்று நிதானியுங்கள். எது நடந்தே ஆக வேண்டும் என்று நினைத்தீர்கள்?"
 ]
};
const pilgrimages=[
 ['duty','Duty','கடமை',['2.46','2.47','2.48','3.30','9.27']],
 ['remembrance','Remembrance','நினைவு',['6.26','8.7','8.13','9.27']],
 ['surrender','Surrender','சரணாகதி',['2.20','18.61','18.63','18.66','18.73']]
];
const preferences='kv7.intent.'+(book?'bk':ik?'ik':'bg'),vault='kv7.reflections',languageKey='kv7.language';
function pref(key){try{return localStorage.getItem(key)}catch{return null}}
function remember(key,value){try{localStorage.setItem(key,value);return true}catch{return false}}
function words(en,ta){return tamil?ta:en}
function languageUI(){
 $('#chant').textContent=words('Chant','ஓது');
 $('#ik').textContent=words('Ilangkural','இளங்குறள்');$('#bg').textContent=words('Bhagavad Gītā','பகவத் கீதை');
 if(!ik)$('#counts').textContent=words('18 chapters · 701 verses','18 அத்தியாயங்கள் · 701 பாடல்கள்');
 $('#lng').textContent=tamil?'EN':'தமிழ்';$('#dock').lang=tamil?'ta':'en';
 $('#hear').textContent=words('Listen','கேட்க');
 $('#today').textContent=words('☼ Today','☼ இன்று');
 $('#journal').textContent=words('My journal','என் குறிப்புகள்');
 $('#guide').textContent=words('Guide ↗','வழிகாட்டி ↗');
 $('.daily').lang=tamil?'ta':'en';
 $('#petalName').textContent=ik?words('Rose lotus','செந்தாமரை'):words('Blue lotus','நீலத் தாமரை');
}
function languageChange(){
 tamil=!tamil;remember(languageKey,tamil?'ta':'en');languageUI();syncPath()
}
let syncPath=()=>{},beginPath=()=>{};
function smallBloom(j,n){
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('viewBox','-40 -40 80 80');svg.setAttribute('aria-hidden','true');svg.classList.add('little');
 for(let i=0;i<n*2;i++){
 const p=document.createElementNS(svg.namespaceURI,'path');p.setAttribute('d','M0 -4 Q-15 -19 0 -36 Q15 -19 0 -4Z');p.setAttribute('transform','rotate('+i*180/n+')');if(i% n<=j)p.classList.add('lit');svg.append(p)
 }return svg
}
function dailyWisdom(){
 const d=new Date(),list=book?titles:ik?bridges:pilgrimages;
 let choice=Number(pref(preferences)??-1);
 if(!Number.isInteger(choice)||choice<0||choice>=list.length)choice=-1;
 function render(){
  show(words('For today','இன்றைய சிந்தனை'));box.className='reading dawn';box.lang=tamil?'ta':'en';
  const change=makeButton(words('தமிழ்','English'),()=>{languageChange();render()});
  const sel=el('select');sel.ariaLabel=words('What would you like to nurture?','எதை வளர்க்க விரும்புகிறீர்கள்?');
  sel.add(new Option(words('A little of everything','அனைத்திலிருந்தும்'),'-1'));
  list.forEach((p,i)=>sel.add(new Option(book?p[+tamil]:p[tamil?(ik?3:2):1],String(i))));
  sel.value=String(choice);
  sel.onchange=()=>{choice=Number(sel.value);if(!remember(preferences,String(choice))){render();box.append(el('p',words('Just for today. This choice could not be saved.','இன்றைக்கு மட்டும். தேர்வைச் சேமிக்க முடியவில்லை.')))}else render()};
  const i=choice<0?dayIndex(d,list.length):choice,x=list[i],ids=book?chapters[i]:ik?[0,1,2]:x[3],j=dayIndex(d,ids.length),ref=ik?(i+1)+'.'+(j+1):ids[j];
  const note=ik?x:pathNotes[ref],k=tamil?3:0;
  const title=book?x[+tamil]:ik?x[tamil?3:1]:note[k],body=book?rows[i*10+j].question:ik?x[tamil?4:2]:note[k+1];
  const prompts=[['Who comes to mind?','யார் உங்கள் நினைவுக்கு வருகிறார்?'],['Recall a moment yesterday when this mattered.','நேற்று இது முக்கியமாக இருந்த ஒரு தருணத்தை நினைவுகூருங்கள்.'],['What small act could carry this into your day?','இந்தச் சிந்தனையை இன்று எந்தச் சிறிய செயலால் வாழ முடியும்?']];
  const practice=book?words('Read Gītā ','கீதை ')+rows[i*10+j].bg:ik?prompts[j][+tamil]:note[k+2];
  box.append(change,el('small',d.toLocaleDateString(tamil?'ta-IN':'en-GB',{day:'numeric',month:'long'})),el('label',sel.ariaLabel),sel,smallBloom(j,ids.length),el('h3',title),el('small',ik?'Ilangkural · IK (Infinite Krishna)':words('Gītā ','கீதை ')+ref),el('p',body),el('blockquote',practice),
   makeButton(words('Write a reflection','குறிப்பு எழுதுக'),()=>journal(ref,book?body:practice)),
   makeButton(words('Open the reading →','படிக்க →'),()=>{if(ik){select(i*(book?10:3)+j);$('article').scrollTop=0}else beginPath(i,j)}),
   makeButton(words('More readings','மேலும் படிக்க'),()=>book?browse(i):$('#moreDaily').click()));
  dialog.scrollTop=0
 }
 render()
}
const bytes=new TextEncoder(),to64=a=>btoa(Array.from(new Uint8Array(a),n=>String.fromCharCode(n)).join('')),from64=s=>Uint8Array.from(atob(s),x=>x.charCodeAt(0));
async function derive(secret,salt){
 const k=await crypto.subtle.importKey('raw',bytes.encode(secret),'PBKDF2',false,['deriveKey']);
 return crypto.subtle.deriveKey({name:'PBKDF2',salt,hash:'SHA-256',iterations:600000},k,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])
}
function journal(ref=rows[pos].ref,prompt=''){
 const tr=words,exists=pref(vault)!==null;
 show(tr('My journal','என் குறிப்புகள்'));box.lang=tamil?'ta':'en';box.className='reading diary';
 const wrap=el('div'),pass=el('input'),confirm=el('input'),err=el('p'),open=el('button',exists?tr('Unlock','திறக்க'):tr('Begin','தொடங்குக'));
 let snapshot=pref(vault),key=null,records=[],timer,closed=false,dirty=false,salt;
 const context=ik?'Ilangkural':'Gītā',tag=context+(book?' I':'')+' · '+ref;
 const bridge=ik?bridges[parseInt(ref)-1]:null;
 const thought=prompt||(book?rows.find(x=>x.ref===ref)?.question:ik?bridge[tamil?4:2]:pathNotes[ref]?.[tamil?5:2])||tr('What stays with you from this verse?','இந்தப் பாடலில் எது உங்கள் மனதில் நிலைக்கிறது?');
 function clear(){if(closed)return;closed=true;clearTimeout(timer);key=null;records=[];wrap.replaceChildren();pass.value=confirm.value='';dialog.removeEventListener('cancel',cancel);$('#close').onclick=()=>dialog.close();window.removeEventListener('pagehide',lock)}
 function lock(){clear();dialog.close()}
 function cancel(e){if(dirty&&!window.confirm(tr('Discard unsaved words?','சேமிக்காத குறிப்பை நீக்கவா?'))){e.preventDefault();return}lock()}
 function touch(){clearTimeout(timer);timer=setTimeout(lock,300000)}
 window.addEventListener('pagehide',lock);dialog.addEventListener('cancel',cancel);dialog.addEventListener('close',clear,{once:true});$('#close').onclick=cancel;
 wrap.oninput=wrap.onclick=touch;touch();
 for(const x of [pass,confirm]){x.type='password';x.autocomplete='off';x.maxLength=256}
 pass.placeholder=pass.ariaLabel=tr('Passphrase','கடவுச்சொல்');confirm.placeholder=confirm.ariaLabel=tr('Repeat passphrase','மீண்டும் உள்ளிடுங்கள்');
 err.setAttribute('role','status');box.append(wrap);
 wrap.append(el('small',tag),el('p',tr('Your words stay in this browser, away from the Guide. Clearing browser data or losing your passphrase means losing your journal. It locks after five quiet minutes.','உங்கள் குறிப்புகள் இந்த உலாவியில் மட்டுமே இருக்கும். வழிகாட்டியுடன் பகிரப்படாது. உலாவித் தரவை அழித்தாலோ கடவுச்சொல்லை மறந்தாலோ குறிப்புகளை மீட்க முடியாது. ஐந்து நிமிடங்கள் பயன்படுத்தாவிட்டால் பூட்டப்படும்.')));
 if(!exists)wrap.append(el('p',tr('Choose at least 12 characters. Your first saved entry sets the passphrase.','குறைந்தது 12 எழுத்துகள் தேவை. முதல் குறிப்பைச் சேமிக்கும்போது கடவுச்சொல் அமைக்கப்படும்.')));
 wrap.append(pass);if(!exists)wrap.append(confirm);wrap.append(open,err);dialog.scrollTop=0;
 open.onclick=async()=>{
  if(!exists&&(pass.value.length<12||pass.value!==confirm.value)){err.textContent=tr('Use 12 or more characters and enter them twice alike.','குறைந்தது 12 எழுத்துகளை இருமுறையும் ஒரே மாதிரி உள்ளிடுங்கள்.');return}
  open.disabled=true;
  try{
   const data=snapshot===null?null:JSON.parse(snapshot);
   salt=data?from64(data.s):crypto.getRandomValues(new Uint8Array(16));
   const derived=await derive(pass.value,salt);if(closed)return;
   const entries=data?JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:from64(data.iv)},derived,from64(data.ct)))):[];
   if(closed)return;key=derived;records=entries;pass.value=confirm.value='';edit()
  }catch{err.textContent=tr('Could not open the journal. Check your passphrase and browser settings.','குறிப்பைத் திறக்க முடியவில்லை. கடவுச்சொல்லையும் உலாவி அமைப்புகளையும் சரிபாருங்கள்.')}
  finally{open.disabled=false}
 };
 function edit(index=-1){
  const item=records[index],field=el('textarea'),save=el('button',tr('Save reflection','சேமிக்க')),note=el('p'),del=el('button',tr('Delete entry','குறிப்பை நீக்குக'));
  field.maxLength=5000;field.rows=5;field.spellcheck=false;field.autocomplete='off';field.ariaLabel=tr('Your reflection','உங்கள் சிந்தனை');field.value=item?.text||'';field.oninput=()=>{dirty=field.value!==(item?.text||'')};
  note.setAttribute('role','status');wrap.replaceChildren(el('small',item?.tag||tag),el('p',item?.thought||thought),field,save,makeButton(tr('Lock','பூட்டு'),cancel));if(item)wrap.append(del);wrap.append(note);
  async function write(remove){
   if(remove&&!window.confirm((records.length===1?tr('Delete the last entry and reset your journal?','கடைசிக் குறிப்பை நீக்கி மீண்டும் தொடங்கவா?'):tr('Delete this entry?','இந்தக் குறிப்பை நீக்கவா?'))))return;
   if(!remove&&!field.value.trim()){note.textContent=tr('Write something first.','முதலில் எழுதுங்கள்.');return}
   const next=records.slice(),entry={tag:item?.tag||tag,thought:item?.thought||thought,text:field.value,date:new Date().toISOString()};
   if(remove)next.splice(index,1);else if(item)next[index]=entry;else next.unshift(entry);
   wrap.inert=true;
   try{
    const iv=crypto.getRandomValues(new Uint8Array(12)),ct=await crypto.subtle.encrypt({name:'AES-GCM',iv},key,bytes.encode(JSON.stringify(next)));
    if(closed)return;
    const raw=JSON.stringify({s:to64(salt),iv:to64(iv),ct:to64(ct)});
    if(localStorage.getItem(vault)!==snapshot)throw Error();
    if(remove&&!next.length){
     localStorage.removeItem(vault);snapshot=null;records=[];dirty=false;lock();return
    }
    if(!remember(vault,raw))throw Error();
    snapshot=raw;records=next;dirty=false;edit();wrap.prepend(el('strong',remove?tr('Entry deleted','நீக்கப்பட்டது'):tr('Saved here','சேமிக்கப்பட்டது')))
   }catch{note.textContent=tr('Not saved. Keep a copy and check other tabs or available space.','சேமிக்க முடியவில்லை. நகலெடுத்து மற்ற சாளரங்களையும் இடவசதியையும் சரிபாருங்கள்.')}
   finally{wrap.inert=false}
  }
  save.onclick=()=>write(false);del.onclick=()=>write(true);
  const change=i=>{if(!dirty||window.confirm(tr('Discard unsaved words?','சேமிக்காத குறிப்பை நீக்கவா?'))){dirty=false;edit(i)}};
  if(item)wrap.append(makeButton(tr('New reflection','புதிய குறிப்பு'),()=>change(-1)));
  records.forEach((r,i)=>wrap.append(makeButton(r.tag+' · '+new Date(r.date).toLocaleDateString(tamil?'ta-IN':'en-GB')+' · '+r.text.slice(0,32),()=>change(i))));
  dialog.scrollTop=0
 }
}

let walk=null,tamil=pref(languageKey)==='ta';
function pathsInit(){
 document.body.classList.toggle('rose',ik);
 $('#journal').onclick=()=>journal();$('#today').onclick=dailyWisdom;languageUI();
 if(ik){const t=makeButton(tamil?'English':'தமிழ்',languageChange);syncPath=()=>{t.textContent=tamil?'English':'தமிழ்';if(rows[pos])select(pos,false)};$('.caption').append(t);return}
 const nav=el('div'),rail=el('div'),panel=el('section'),toggle=el('button'),head=el('div'),intro=el('h2');
 nav.id='pilgrim';rail.id='ways';panel.id='walk';panel.hidden=true;head.append(intro,toggle);nav.append(head,rail);
 $('#sky').prepend(nav);$('article').prepend(panel);
 const tr=(a,b)=>tamil?b:a;
 function labels(){
  nav.lang=tamil?'ta':'en';intro.textContent=tr('For you, Krishna.','கிருஷ்ணா, உனக்கே.');toggle.textContent=tr('தமிழ்','English');
  rail.replaceChildren(...pilgrimages.map((p,i)=>{
   const b=makeButton(p[1+Number(tamil)],()=>go(i,0));b.setAttribute('aria-pressed',walk?.i===i);return b
  }))
 }
 function go(i,j,replace=false,move=true){
  const p=pilgrimages[i],ref=p[3][j];
  history[replace?'replaceState':'pushState'](null,'','#'+p[0]+'/'+(j+1)+'/'+tr('en','ta'));
  openStep(i,j,move)
 }
 function openStep(i,j,move){
  const p=pilgrimages[i],ids=p[3],ref=ids[j],k=tamil?3:0,r=pathNotes[ref];
  select(rows.findIndex(x=>x.ref===ref),false);walk={i,j,ids};labels();draw();
  panel.hidden=false;panel.lang=tr('en','ta');panel.replaceChildren();
  const h=el('h2',r[k]);h.tabIndex=-1;
  const progress=el('div');progress.className='beads';
  ids.forEach((id,n)=>{
   const b=makeButton(id,()=>go(i,n));b.ariaLabel=tr('Gītā ','கீதை ')+id;
   if(n===j)b.setAttribute('aria-current','step');progress.append(b)
  });
  const verse=rows[pos],details=el('details'),sa=el('p',verse.sa),en=el('p',verse.en);sa.lang='sa';en.lang='en';
  details.append(el('summary',tr('Read the verse','பாடலைப் படிக்க')+' · '+ref),sa,en,link('Annie Besant · 1922 ↗',verse.url));
  const actions=el('div');actions.className='walkActions';
  const last=j===ids.length-1,next=(i+1)%3;
  actions.append(makeButton(j?'← '+tr('Back','பின்'):tr('Lotus','தாமரை'),()=>j?go(i,j-1):select(pos)),
   makeButton(last?i===2?tr('Rest here','இங்கே நிறைவு'):pilgrimages[next][1+Number(tamil)]+' →':tr('Continue','தொடர்க')+' →',()=>{
    if(!last)return go(i,j+1);if(i!==2)return go(next,0);
    panel.replaceChildren(el('h2',tr('For you, Krishna.','கிருஷ்ணா, உனக்கே.')),el('p',tr('May the work of these hands be an offering to you.','இந்தக் கரங்களின் செயல் உனக்கு அர்ப்பணமாகட்டும்.')),makeButton(tr('Return to the Lotus','தாமரைக்குத் திரும்புக'),()=>{select(pos);nav.scrollIntoView()}));panel.scrollIntoView({block:'start'})
   }));
  const lang=makeButton(toggle.textContent,()=>toggle.click());lang.className='walkLang';
  panel.append(lang,smallBloom(j,ids.length),el('small',p[1+Number(tamil)]+'　'+(j+1)+' / '+ids.length),progress,h,
   el('small',tr('Reflection · Gītā ','சிந்தனை · கீதை ')+ref),el('p',r[k+1]),details,
   el('blockquote',r[k+2]),actions,makeButton(tr('Write a reflection','குறிப்பு எழுதுக'),()=>journal(ref)),makeButton(tr('Ask about this verse','இப்பாடலைப் பற்றிக் கேளுங்கள்'),()=>$('#explain').click()));
  if(move){h.focus({preventScroll:true});$('article').scrollTop=0}
 }
 beginPath=go;toggle.onclick=languageChange;syncPath=()=>{if(walk)go(walk.i,walk.j,true);else {labels();if(rows[pos])select(pos,false)}};
 leavePath=()=>{walk=null;panel.hidden=true;labels()};
 resolvePath=()=>{
  const m=location.hash.match(/^#(duty|remembrance|surrender)\/([1-5])\/(ta|en)$/);
  if(!m)return false;const i=pilgrimages.findIndex(p=>p[0]===m[1]),j=Number(m[2])-1;
  if(!pilgrimages[i][3][j])return false;
  tamil=m[3]==='ta';languageUI();openStep(i,j,true);return true
 };
 labels()
}

let leavePath=()=>{},resolvePath=()=>false;
const taChapter='அர்ஜுனனின் துயரம்|ஞானமும் செயலும்|செயலின் பாதை|ஞானமும் வேள்வியும்|துறவு|தியானம்|இறையை அறிதல்|அழிவற்றது|ராஜ ரகசியம்|இறைவனின் வெளிப்பாடுகள்|விஸ்வரூபம்|பக்தி|களமும் அதை அறிபவரும்|மூன்று குணங்கள்|புருஷோத்தமன்|இரு இயல்புகள்|மூவகை நம்பிக்கை|விடுதலை'.split('|');
const themesTogether=[["Light within is more than clarity for oneself. It changes how we recognise the life in another.", "அக ஒளி நமக்கு மட்டும் தெளிவு தருவதில்லை. பிறருள் உள்ள உயிரை நாம் காணும் விதத்தையும் அது மாற்றுகிறது."], ["A feeling can fill the mind. Can we also notice the one who is aware of it?", "ஒரு உணர்வு மனதை நிறைக்கலாம். அதை அறிபவரையும் நம்மால் கவனிக்க முடியுமா?"], ["Care asks for our attention. Attachment asks for a particular ending. Where do the two part ways?", "அக்கறை நம் கவனத்தைக் கேட்கிறது. பற்று ஒரு குறிப்பிட்ட முடிவைக் கேட்கிறது. இரண்டும் எங்கே பிரிகின்றன?"], ["Listen to the intention beneath a true statement. Is there kindness there too?", "உண்மையான சொல்லின் பின்னுள்ள நோக்கத்தைக் கவனியுங்கள். அங்கே அன்பும் உள்ளதா?"], ["The work may look the same from outside. What changes within when you offer it to Krishna?", "வெளியே செயல் ஒன்றாகவே தெரியலாம். அதைக் கிருஷ்ணருக்கு அர்ப்பணிக்கும்போது உள்ளே என்ன மாறுகிறது?"], ["Each time attention wanders, returning gently is itself the practice.", "கவனம் சிதறும் ஒவ்வொரு முறையும் அதை மெதுவாகத் திருப்புவதே பயிற்சி."], ["Before choosing words, imagine receiving them. How does that change your voice?", "சொற்களைத் தேர்ந்தெடுக்கும் முன் அவற்றைக் கேட்பவராக உங்களை நினைத்துப் பாருங்கள். உங்கள் குரல் எப்படி மாறுகிறது?"], ["As forms come and go, what does it mean to remember the eternal in an ordinary moment?", "வடிவங்கள் தோன்றி மறையும்போது, ஒரு சாதாரண தருணத்தில் நிலையானதை நினைவுகூர்வது என்றால் என்ன?"], ["Notice what fuels the fire within. Can the same energy become the courage to change?", "அக நெருப்புக்கு எது எரிபொருளாகிறது? அதே ஆற்றல் மாறுவதற்கான துணிவாக முடியுமா?"], ["A duty takes shape in the person before you and the care you can give today.", "இன்று உங்கள் முன் இருப்பவருக்கு நீங்கள் தரக்கூடிய அக்கறையில் கடமை வடிவம் பெறுகிறது."], ["Bring the vastness of the vision back to one face. What does seeing unity ask of you now?", "பிரபஞ்சத்தின் விரிவை ஒரு முகத்தில் காணுங்கள். ஒருமையை உணர்ந்தபின் இப்போது என்ன செய்வீர்கள்?"]];
function paired(r){
 const story=$('#story'),tr=words;story.lang=tamil&&book?'ta':'en';
 if(book){
  const verse=edition.get(r.bg);
  $('#book').textContent=tr('Ilangkural · Book One','இளங்குறள் · நூல் ஒன்று')+'　'+r.ref;
  $('#name').textContent=r.title;
  const by=el('span',tr('By IK · Infinite Krishna','ஆசிரியர் IK · Infinite Krishna')),prompt=el('p',r.question);prompt.lang=tamil?'ta':'en';
  const a=el('a',tr('Read Gītā ','கீதை ')+r.bg+' ↗');a.href='/krishnaverse#'+r.bg;
  const detail=el('details');detail.append(el('summary',tr('Read together','இணைத்துப் படிக்க')),el('p',verse.sa),el('p',verse.en),link('Annie Besant · 1922 ↗',verse.url),link('Wikisource · CC BY-SA 4.0','https://creativecommons.org/licenses/by-sa/4.0/'));
  detail.querySelector('p').lang='sa';
  detail.prepend(el('small',tr('A thread through this chapter','இந்த அத்தியாயத்தின் மையச் சிந்தனை')),el('p',themesTogether[parseInt(r.ref)-1][+tamil]),el('small',tr('Bhagavad Gītā','பகவத் கீதை')+' · '+r.bg));
  story.replaceChildren(by,el('small',tr('For reflection','சிந்திக்க')),prompt,a,detail);
  $('#choose').textContent=tr('Book One','நூல் ஒன்று')+' · '+r.ref+' ⌄';
 }else if(!ik){
  if(tamil&&pathNotes[r.ref]){const ta=el('p',pathNotes[r.ref][4]);ta.lang='ta';story.prepend(el('small','சிந்தனை'),ta)}
  if(tamil){
    const [c,v]=r.ref.split('.');
    $('#name').lang='ta';$('#name').textContent=taChapter[c-1];
    $('#choose').textContent='அத்தியாயம் '+c+' · பாடல் '+v+' ⌄';
    $('#book').textContent='பகவத் கீதை · '+r.ref;
   }
   const matches=pairs.filter(p=>p[1]===r.ref);
  if(matches.length){
   const d=el('details');d.className='returning';d.append(el('summary',tr('Read alongside Ilangkural','இளங்குறளுடன் படிக்க')+' · '+matches.length));
   for(const [id,,en,ta] of matches){const a=el('a',id+'　'+tr(en,ta));a.href='/krishnaverse/ilangkural#b/'+id;d.append(a)}
   story.prepend(d)
  }
 }
 $('#save').textContent=saved.has(r.uid)?tr('✓ Saved','✓ சேமித்தது'):tr('＋ Save','＋ சேமி');
 $('article').scrollTop=0;window.speechSynthesis?.cancel();$('#hear').textContent=tr('Listen','கேட்க');
}
function toolSheet(){
 show(words('Explore','தேடுக'));box.className='reading';
 const actions=el('div');actions.className='actions';
 const use=(name,id)=>makeButton(name,()=>{dialog.close();$(id).click()});
 actions.append(use(words('Index','அட்டவணை'),'#choose'),use(words('Saved','சேமித்தவை'),'#saved'),use(words('About','அறிமுகம்'),'#source'));
 if(ik){const a=el('a',book?words('Earlier reflections','முந்தைய சிந்தனைகள்'):words('Book One','நூல் ஒன்று'));a.href=book?'/krishnaverse/ilangkural#1.1':'/krishnaverse/ilangkural#b/1.1';actions.append(a)}
 else actions.append(use(words('Paired readings','இணைப் பாடல்கள்'),'#reader'));
 const search=el('form'),q=el('input');q.ariaLabel=q.placeholder=words('Number or word','எண் அல்லது சொல்');q.required=true;
 search.append(q,el('button',words('Find','தேடு')));const msg=el('p');msg.role='status';
 search.onsubmit=e=>{e.preventDefault();$('#find').value=q.value;$('#find').form.requestSubmit();msg.textContent=$('#error').textContent};
 box.append(actions,search,msg);
 if(!ik){box.append(el('small',words('Read together','இணைத்துப் படியுங்கள்')),...Array.from($('#paths').children,b=>makeButton(b.textContent,()=>b.click())))}
 dialog.scrollTop=0
}
function arrange(){
 const dock=el('div'),menu=makeButton('☰',toolSheet),lng=makeButton('',languageChange);
 dock.id='dock';menu.ariaLabel='Menu';lng.id='lng';$('header').append(lng,menu);
 const hear=makeButton('',()=>{
  const r=rows[pos],voiceLang=tamil&&(book||walk||pathNotes[r.ref])?'ta':'en';
  const phrase=walk?pathNotes[r.ref][tamil?4:1]:book?r.question:ik?r.question:voiceLang==='ta'?pathNotes[r.ref][4]:r.en;
  function silent(){show(words('Listen','கேட்க'));box.append(el('p',words('A reading voice is unavailable on this device.','இந்தச் சாதனத்தில் வாசிக்கும் குரல் கிடைக்கவில்லை.')),el('p',phrase))}
  if(!window.speechSynthesis)return silent();
  if(speechSynthesis.speaking){speechSynthesis.cancel();hear.textContent=words('Listen','கேட்க');return}
  const v=speechSynthesis.getVoices().find(x=>x.localService&&x.lang.toLowerCase().startsWith(voiceLang));if(!v)return silent();
  const u=new SpeechSynthesisUtterance(phrase);u.voice=v;u.lang=v.lang;u.rate=.9;
  u.onend=u.onerror=()=>hear.textContent=words('Listen','கேட்க');hear.textContent=words('Stop','நிறுத்து');speechSynthesis.speak(u)
 });hear.id='hear';window.speechSynthesis?.getVoices();
 dock.append($('#today'),hear,$('#guide'),$('#journal'));document.body.append(dock);
 const buttons=$('.controls'),pane=el('section'),page=$('article');
 pane.id='pane';page.before(pane);pane.append(page,buttons);
 const chant=makeButton('',()=>{
   show(words('Chant together','சேர்ந்து ஓதுவோம்'));
   const sound=el('div',words('Oṁ','ஓம்'));sound.className='om';
   const count=el('p'); count.role='status';
   let i=0;
   const repeat=makeButton(words('Begin','தொடங்கு'),()=>{
    i=i%3+1;count.textContent=i+' / 3';
    sound.getAnimations().forEach(a=>a.cancel());
    if(!matchMedia('(prefers-reduced-motion: reduce)').matches)sound.animate([{transform:'scale(.85)'},{transform:'scale(1.13)',textShadow:'0 0 30px gold',offset:.33},{transform:'scale(1)'}],{duration:5200});
    repeat.textContent=i===3?words('Begin again','மீண்டும் தொடங்கு'):words('Repeat','மீண்டும்');
   });
   const a=el('a',words('Read Gītā 8.13','கீதை 8.13'));a.href='/krishnaverse#8.13';a.onclick=()=>dialog.close();
   box.append(sound,el('p',words('Take a gentle breath. Let the sound fade into silence.','இயல்பாக மூச்சை இழுங்கள். ஒலி மெதுவாக மௌனத்தில் கரையட்டும்.')),count,repeat,a)
 });chant.id='chant';dock.insertBefore(chant,$('#guide'));
 if(book)$('#source').onclick=()=>{show(words('Ilangkural','இளங்குறள்'));box.append(el('p','IK · Infinite Krishna'),el('p',words('The numbers follow Book One. Each question is a companion to the work, paired with a passage from the Bhagavad Gītā.','எண்கள் முதல் நூலின் வரிசையில் உள்ளன. ஒவ்வொரு கேள்வியும் நூலுடன் சிந்திக்க உதவும் வகையில் ஒரு கீதைப் பாடலுடன் இணைக்கப்பட்டுள்ளது.')))};
}

function select(i,push=true){
 if(walk)leavePath();

 if(!rows[i])return;
 pos=i;dialog.close();let r=rows[i],ref=r.ref,[c,v]=ref.split('.');
 const hash=(book?'#b/':'#')+ref;if(push&&location.hash!==hash)history.pushState(null,'',hash);
 $('#error').textContent='';$('#name').lang=book&&tamil?'ta':'en';$('#name').textContent=r.title;$('#book').textContent=name+'　 /　'+(ik?'Reflection ':'BG ')+ref;
 document.title=name+' · '+(ik?'Reflection ':'BG ')+ref+' · Krishnaverse';
 $('#choose').textContent=(ik?'Theme '+c+' · Reflection ':'Chapter '+c+' · Verse ')+v+'　⌄';
 if(ik)$('#story').replaceChildren(smallBloom(+v-1,3),el('small',r.theme),el('p',r.question),el('p','Ilangkural by IK (Infinite Krishna) · Inspired by the Bhagavad Gītā. These companion questions explore its themes in daily life.'));
 else {
  const sa=el('p',r.sa);sa.lang='sa';
  $('#story').replaceChildren(sa,el('small','English · Annie Besant, 1922'),el('p',r.en),link('Wikisource contributors ↗',r.url),document.createTextNode(' · '),link('CC BY-SA 4.0','https://creativecommons.org/licenses/by-sa/4.0/'));
 }
 const cross=book?null:bridgeFor(ref);if(cross){cross.className='bridge';$('#story').append(cross)}
 if(ik)$('#story').append(makeButton(words('Write a reflection','குறிப்பு எழுதுக'),()=>journal(ref)));
 $('#explain').textContent=ik?'Explore Gītā '+bridges[Number(c)-1][0]+' with Krishna Guide':'Krishna Guide · '+ref;
 $('#trail').textContent=ik?'Continue reflecting':r.guides?'Read together':'Explore this chapter';
 const paths=$('#paths');paths.replaceChildren();
 for(const e of r.edges){
   const other=rows[e.j];
   const b=makeButton('',()=>{select(e.j);if(innerWidth<951)$('article').scrollTop=0});
   if(e.title){
     b.className='pair';
     b.append(el('strong',e.title),el('span',e.note),el('small','Read '+other.ref+' →'));
   }else b.textContent=ik?other.title+' →':other.ref+' · '+e.terms.join(' · ');
   paths.append(b);
 }
 $('#prev').disabled=!i;$('#next').disabled=i===rows.length-1;$('#slider').value=i+1;$('#slider').setAttribute('aria-valuetext',ref);
 $('#reader').href='#'+rows[r.edges[0].j].ref;$('#reader').textContent=ik?'Next reflection →':'Browse paired readings';if(ik)$('#reader').href='#'+rows[(i+1)%rows.length].ref;else $('#reader').onclick=e=>{e.preventDefault();show('Paired readings');for(const [a,b,title] of readings)box.append(makeButton(a+' · '+b+'　'+title,()=>{select(rows.findIndex(x=>x.ref===a));$('#paths').scrollIntoView({block:'center'})}))};
 $('#total').textContent=saved.size;$('#save').textContent=saved.has(r.uid)?'✓ Saved':'＋ Save';$('#save').setAttribute('aria-pressed',saved.has(r.uid));paired(r);draw()
}
function resolve(){if(ik&&book===/^#\d/.test(location.hash)){location.reload();return}if(resolvePath())return;let i=rows.findIndex(r=>r.ref===(location.hash.slice(book?3:1)||fallback));select(i<0?rows.findIndex(r=>r.ref===fallback):i,false);if(i<0)$('#error').textContent='We couldn’t find that passage. Showing '+fallback+'.'}
function browse(c){
 show(words(ik?'Theme index':'Chapter index',ik?'பொருளடக்கம்':'அத்தியாயங்கள்'));let s=el('select');s.setAttribute('aria-label',section);
 chapters.forEach((ch,j)=>s.add(new Option((j+1)+' · '+(tamil&&!ik?taChapter[j]:rows[ch[0]].title),j)));
 s.value=c;let grid=el('div');grid.className='grid';box.append(s,grid);
 function fill(){grid.replaceChildren();for(let i of chapters[s.value]){let b=makeButton(rows[i].ref.split('.')[1],()=>select(i));b.setAttribute('aria-label',name+' '+rows[i].ref);b.setAttribute('aria-pressed',i===pos);grid.append(b)}}s.onchange=fill;fill();s.focus()
}
// Editorial readings are separate from the edition. Dates follow the reader's calendar.
const lessons=[
 ['2.47','When the outcome feels too important','A job interview can matter deeply. You can prepare, answer honestly and still leave the decision with someone else. Krishna makes room for effort without a claim on its reward.','Name one thing you can do before noon and one result you cannot promise.','முடிவைப் பற்றிய கவலை','இன்று உங்களால் செய்ய முடிந்த ஒரு செயலைத் தேர்ந்தெடுங்கள். அதன் பலனை உங்களால் உறுதி செய்ய முடியுமா?','work|duty|karma|job|reward|results?|outcome|success|failure|control|வேலை|கடமை|பலன்|கர்ம','2.48','3.20'],
 ['2.62','Before anger takes hold','A thought can become a demand. Krishna traces how dwelling on something can turn into attachment, desire and anger. The following verse asks what anger does to judgment.','Finish the sentence “I thought I had to have…” before replying.','கோபத்திற்கு முன்','கோபம் வருவதற்கு முன் எது கிடைத்தே ஆக வேண்டும் என்று நினைத்தீர்கள்? பதில் சொல்லும் முன் சற்று நிதானியுங்கள்.','angry|anger|rage|frustrat|desire|attachment|கோப|ஆசை','2.63','16.21'],
 ['9.27','A day as an offering','Krishna includes eating and giving among the things one can offer him. A meal prepared for someone tired can become a quiet act of devotion.','Choose one ordinary task. Before starting, ask whom it serves.','அன்றாட வாழ்வில் அர்ப்பணிப்பு','இன்று ஒரு சாதாரண வேலையை இறைவனுக்கு அர்ப்பணிப்பதாக எண்ணிச் செய்யுங்கள். அதைச் செய்யும் விதம் மாறுகிறதா?','offer|devot|lord|krishna|god|worship|prayer|bhakti|பக்தி|இறைவ|கிருஷ்ண','9.26','3.30'],
 ['6.26','Begin again','The mind wanders even during a practice we care about. The repeated return is itself part of the practice.','When you notice a distraction, quietly return to one line of the verse.','மீண்டும் தொடங்குங்கள்','மனம் அலைபாயும்போது ஒரு வரியை மட்டும் மீண்டும் கவனத்துடன் படியுங்கள்.','focus|mind|meditat|attenti|distract|restless|கவன|மன|தியான','6.35','12.9'],
 ['17.15','The message you almost sent','Truth and kindness can pull in different directions. Krishna asks us to consider whether words are also beneficial.','Read your draft as its recipient. Keep the truth and remove one unnecessary sting.','சொல்லும் விதம்','உங்கள் செய்தியைப் பெறுபவரின் நிலையில் இருந்து படியுங்கள். உண்மையை மாற்றாமல் இன்னும் கனிவாகச் சொல்ல முடியுமா?','speech|speak|words|message|argument|truth|பேச|சொல்|உண்மை','16.2','12.13'],
 ['18.66','What can I leave with Krishna?','Arjuna hears a call to take refuge after a long conversation about how to act. Read it beside 18.63, where Krishna asks him to reflect and choose. Where do trust and responsibility meet for you?','Name a worry you can entrust to Krishna. What still calls for your care today?','இறைவனிடம் ஒப்படைத்தல்','எந்தக் கவலையை இறைவனிடம் ஒப்படைக்கலாம்? இன்று நீங்கள் கவனிக்க வேண்டிய பொறுப்பு என்ன?','surrender|refuge|let go|trust|soul|faith|worr|சரண|நம்பிக்கை|கவலை','18.63','18.73'],
 ['16.21','When wanting becomes taking','This verse names three dangers together. It leaves open how greed arises. Compare 2.62–63, where the sequence runs from attachment through anger to impaired judgment.','Think of a choice where getting more would leave someone else with less. What would enough look like?','எவ்வளவு போதும்?','ஆசை, கோபம், பேராசை ஆகிய மூன்றையும் இந்தப் பாடல் குறிப்பிடுகிறது. எவ்வளவு கிடைத்தால் போதும் என்று இன்று சிந்தியுங்கள்.','greed|lust|money|wealth|பேராசை|பணம்','2.62','3.37'],
 ['9.26','A small gift','A leaf, a flower, a fruit, water. Krishna names gifts that can fit in an open hand. What makes them precious is the devotion with which they are given.','Give something small today without looking for recognition.','ஒரு சிறிய பரிசு','அங்கீகாரத்தை எதிர்பார்க்காமல் இன்று ஒரு சிறிய பரிசைக் கொடுங்கள்.','give|gift|genero|charity|தான|பரிசு','17.20','9.27']
];
const guideTopics=lessons.map(x=>x[0]);
function dayIndex(d,n){return Math.floor(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000)%n}
function lessonFor(q){
 const ref=q.match(/\d+[.:]\d+/)?.[0].replace(':','.');
 if(ref)return lessons.find(x=>x[0]===ref);
 const input=q.toLowerCase().normalize();
 return lessons.find(x=>x[0]==='16.21'&&new RegExp(x[6]).test(input))||lessons.find(x=>new RegExp(x[6]).test(input))
}
// Independent editorial pairings for the public reflection themes.
const bridges=[
 ['4.34','Listening','A student makes room for wisdom by asking a sincere question.','கேட்பது','பதில் சொல்லும் முன், புரிந்துகொள்ள ஒரு கேள்வி கேளுங்கள்.'],
 ['17.15','Kind words','What would make an honest sentence helpful to the person hearing it?','இனிய சொல்','உண்மையை அன்புடன் எப்படிச் சொல்லலாம்?'],
 ['9.26','Gratitude','A small gift can carry a great deal of care. Who offered you one today?','நன்றி','இன்று நீங்கள் பெற்ற சிறிய உதவியை நினைத்துப் பாருங்கள்.'],
 ['12.13','Friendship','Where might friendship begin if we set aside an old grievance?','நட்பு','பழைய மனக்கசப்பை விட்டால் நட்பு எப்படி மாறும்?'],
 ['6.35','Patience','Returning to a practice takes patience with our own restless minds.','பொறுமை','மனம் அலைந்தாலும் பொறுமையுடன் மீண்டும் தொடங்குங்கள்.'],
 ['17.20','Generosity','What changes when we give without expecting a favour in return?','ஈகை','கைம்மாறு எதிர்பார்க்காமல் இன்று எதைக் கொடுக்கலாம்?'],
 ['5.18','Fairness','Equal regard begins with noticing whom we tend to overlook.','சமநோக்கு','யாருடைய குரலை நாம் கேட்கத் தவறுகிறோம்?'],
 ['2.62','Restraint','What thought keeps returning just before impatience takes over?','அடக்கம்','கோபம் வரும்முன் மனதில் எழும் எண்ணத்தைக் கவனியுங்கள்.'],
 ['16.1','Courage','Fearlessness appears beside generosity. Whom might your courage help?','துணிவு','உங்கள் துணிவு இன்று யாருக்கு உதவும்?'],
 ['18.63','Learning','After listening to a teacher, what do you still need to decide for yourself?','கற்றல்','அறிவுரையைக் கேட்டபின் நீங்களே எடுக்க வேண்டிய முடிவு என்ன?'],
 ['6.32','Care','Can another person’s discomfort matter to you as much as your own?','அக்கறை','மற்றவரின் துயரை உங்கள் துயராக உணர முடிகிறதா?']
];
function bridgeFor(ref){
 const b=ik?bridges[parseInt(ref)-1]:bridges.find(x=>x[0]===ref);
 if(!b)return null;
 const a=el('a',ik?'Bhagavad Gītā '+b[0]+' ↗':'Ilangkural · '+b[1]+' ↗');
 a.href=ik?'/krishnaverse#'+b[0]:'/krishnaverse/ilangkural#'+(bridges.indexOf(b)+1)+'.1';
 return a
}
function guideInit(){
 const daily=$('#today'),guide=$('#guide');
 function jump(ref){const i=rows.findIndex(r=>r.ref===ref);if(i>=0){select(i);$('article').scrollTop=0}}
 function readButton(ref){return makeButton('Read '+ref+' →',()=>jump(ref))}
 function listen(text,lang){
  if(!window.speechSynthesis)return;
  const voice=speechSynthesis.getVoices().find(v=>v.localService&&v.lang.toLowerCase().startsWith(lang));
  if(!voice)return;
  const b=makeButton(lang==='ta'?'கேட்க':'Listen',()=>{
   if(speechSynthesis.speaking){speechSynthesis.cancel();b.textContent=lang==='ta'?'கேட்க':'Listen';return}
   const u=new SpeechSynthesisUtterance(text);u.voice=voice;u.lang=voice.lang;u.rate=.93;
   u.onend=u.onerror=()=>b.textContent=lang==='ta'?'கேட்க':'Listen';b.textContent='■ Stop';speechSynthesis.speak(u)
  });box.append(b)
 }
 dialog.addEventListener('close',()=>window.speechSynthesis?.cancel());
 function paint(x,ta=false){
  window.speechSynthesis?.cancel();box.replaceChildren();box.className='reading';
  const [ref,title,meaning,practice,tamil,thought,,,,]=x,r=rows.find(r=>r.ref===ref);
  const h=el('h3',ta?tamil:title),p=el('p',ta?thought:meaning);
  h.lang=p.lang=ta?'ta':'en';
  const quote=el('blockquote',r.en);
  box.append(el('small','Bhagavad Gītā  ·  '+ref),h,quote,link('Annie Besant · Wikisource ↗',r.url),link('CC BY-SA 4.0','https://creativecommons.org/licenses/by-sa/4.0/'),p);
  if(!ta)box.append(el('strong','Try this today'),el('p',practice));
  const bar=el('div');bar.className='actions';bar.append(makeButton(ta?'English':'தமிழ்',()=>paint(x,!ta)),readButton(ref));box.append(bar);
  listen(ta?thought:meaning+' '+practice,ta?'ta':'en');
  box.append(makeButton('Krishna Guide · '+ref,()=>explainVerse(ref,ta?'ta':'en')),el('small','Read alongside'),readButton(x[7]),readButton(x[8]),makeButton('Explore another question',ask));dialog.scrollTop=0
 }
 function ask(){
  window.speechSynthesis?.cancel();show('What’s on your mind?');box.className='reading';
  const input=el('input');input.required=true;input.maxLength=360;input.placeholder='How do I let go of a result?';input.setAttribute('aria-label','Your question');
  const form=el('form'),submit=el('button','Find');form.append(input,submit);
  const note=el('p','Choose a theme or write in English or Tamil. Your question stays on this device.');
  note.setAttribute('role','status');box.append(form,note);
  form.onsubmit=e=>{e.preventDefault();const match=lessonFor(input.value);
   if(match)paint(match,/[\u0B80-\u0BFF]/.test(input.value));
   else note.textContent='I couldn’t match that question. Which of these readings feels closest?'
  };
  for(const x of lessons)box.append(makeButton(x[1],()=>paint(x)));dialog.scrollTop=0;
 }
 $('#moreDaily').onclick=()=>{
  const d=new Date();show(d.toLocaleDateString('en-GB',{day:'numeric',month:'long'}));box.className='reading';
  if(!ik)return paint(lessons[dayIndex(d,lessons.length)],tamil);
  pause(dayIndex(d,rows.length),tamil,true)
 };
 function pause(i,ta=false,today=false){
  const r=rows[i],idx=parseInt(r.ref)-1,[ref,title,thought,tamil,taThought]=bridges[idx];
  window.speechSynthesis?.cancel();show(today?new Date().toLocaleDateString(ta?'ta-IN':'en-GB',{day:'numeric',month:'long'}):'A moment to pause');box.className='reading';
  const h=el('h3',ta?tamil:title),p=el('p',ta?taThought:thought);h.lang=p.lang=ta?'ta':'en';
  box.append(h,p,makeButton(ta?'English':'தமிழ்',()=>pause(i,!ta,today)));
  listen(ta?taThought:thought,ta?'ta':'en');
  if(!ta)for(const j of today?[i]:chapters[idx])box.append(el('small',rows[j].theme),el('p',rows[j].question));
  box.append(bridgeFor(r.ref),makeButton('Krishna Guide · '+ref,()=>explainVerse(ref,ta?'ta':'en')),readButton(r.ref));dialog.scrollTop=0
 }
 function explainVerse(start,lang='en'){
  window.speechSynthesis?.cancel();
  show('Krishna Guide');box.className='reading chat';
  const language=el('select'),nick=el('input'),welcome=el('p'),log=el('div'),quick=el('div'),form=el('form'),q=el('input'),send=el('button'),notice=el('label'),consent=el('input'),info=el('span'),status=el('p'),reset=el('button'),bar=el('div'),local=el('button');
  let memory=[],ref=start,busy=false;
  bar.className='actions';bar.append(language,reset);log.setAttribute('role','log');status.setAttribute('role','status');
  language.add(new Option('English','en'));language.add(new Option('தமிழ்','ta'));language.value=lang;language.ariaLabel='Language';
  nick.maxLength=30;nick.autocomplete='off';nick.dir='auto';welcome.className='welcome';
  consent.type='checkbox';notice.append(consent,info);q.maxLength=360;q.required=true;q.autocomplete='off';
  form.append(q,send);box.append(bar,nick,welcome,quick,log,status,notice,form,local);
  const tr=(en,ta)=>language.value==='ta'?ta:en;
  function greet(){
   const n=nick.value.trim();
   welcome.textContent=tr('Welcome, '+(n||'friend')+'. What is weighing on your mind today?', 'வணக்கம்'+(n?' '+n:'')+'! இன்று உங்கள் மனதில் என்ன ஓடுகிறது?')
  }
  function cite(node,id){
   node.append(link(tr('Read Gītā ','கீதை ')+id+' ↗','/krishnaverse#'+id));
   if(book&&rows[pos].bg===id){node.append(el('small','Ilangkural · IK · '+rows[pos].ref));return}const i=bridges.findIndex(b=>b[0]===id);
   if(i>=0)node.append(link(tr('Ilangkural · ','இளங்குறள் · ')+bridges[i][tr(1,3)]+' ↗','/krishnaverse/ilangkural#'+(i+1)+'.1'))
  }
  function turn(question,answer,id,label){
   const item=el('section');item.lang=language.value;
   item.append(el('strong',question),el('small',label),el('p',answer));cite(item,id);log.append(item);
   item.scrollIntoView({block:'nearest'})
  }
  function draw(){
   box.lang=language.value;greet();
   reset.textContent=tr('Start over','மீண்டும் தொடங்குக');
   nick.placeholder=nick.ariaLabel=tr('Your name, if you wish · stays here','விருப்பமிருந்தால் உங்கள் பெயர்');
   quick.replaceChildren(el('small',tr('Explore together · Gītā ','கீதை · ')+ref));cite(quick,ref);
   const b=book?null:bridges.find(x=>x[0]===ref);
   if(book&&rows[pos].bg===ref)quick.append(el('p',pairs[pos][tr(2,3)]));
   if(b)quick.append(el('p',tr('Alongside Ilangkural by IK (Infinite Krishna) · ','இளங்குறள் · IK (Infinite Krishna) · ')+b[tr(2,4)]));
   const tips=el('div');tips.className='actions';
   for(const i of [0,1,5]){
    const x=lessons[i],title=x[tr(1,4)];
    tips.append(makeButton(title,()=>{ref=x[0];memory=[];draw();turn(title,tr(x[2]+' '+x[3],x[5]),ref,tr('Daily reading','தினச் சிந்தனை'))}))
   }
   const extra=el('details');extra.append(el('summary',tr('More questions','மேலும் கேள்விகள்')),tips);quick.append(extra);
   info.textContent=tr('Allow DeepSeek for this chat. Sends up to three recent questions on this passage and public reading material. Leave out personal details. Verified sign-in required.','இந்த உரையாடலுக்கு DeepSeek அனுமதி. இந்தப் பாடல் தொடர்பான கடைசி மூன்று கேள்விகளும் பொதுப் பாடப் பகுதிகளும் பகிரப்படும். தனிப்பட்ட தகவல்களைத் தவிர்க்கவும். உறுதிப்படுத்தப்பட்ட கணக்கு தேவை.');
   q.placeholder=q.ariaLabel=tr('Ask about this reading…','இந்தப் பாடலைப் பற்றிக் கேளுங்கள்…');send.textContent=tr('Send','அனுப்பு');
   local.textContent=tr('Browse without AI','AI இன்றி படிக்க');status.textContent=''
  }
  local.onclick=()=>book?browse(parseInt(rows[pos].ref)-1):ik?pause(pos,language.value==='ta'):ask();
  reset.onclick=()=>{nick.value=q.value='';consent.checked=false;log.replaceChildren();memory=[];ref=start;draw();dialog.scrollTop=0};
  language.onchange=draw;nick.oninput=greet;draw();dialog.scrollTop=0;
  form.onsubmit=async e=>{
   e.preventDefault();if(busy)return;
   if(!consent.checked){status.textContent=tr('Choose whether to allow chat or browse without AI.','அனுமதி அளிக்கவும் அல்லது AI இன்றி படிக்கவும்.');consent.focus();return}
   const question=q.value.trim();if(!question)return;
   const messages=[...memory,question].slice(-3);
   function lock(flag){busy=flag;for(const x of box.querySelectorAll('button,input,select'))x.disabled=flag}
   lock(true);status.textContent=tr('Reading with you…','படிக்கிறேன்…');
   try{
    const res=await fetch('/api/sfe/krishnaverse/guide',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({ref,language:language.value,messages,consent:true}),signal:AbortSignal.timeout(24000)});
    if(!log.isConnected||!dialog.open)return;
    if(!res.ok){
     status.textContent=res.status===401?tr('Sign in to chat. ','உள்நுழையவும். '):res.status===403?tr('Verify your email first.','மின்னஞ்சலை உறுதிசெய்யவும்.'):res.status===429?tr('Chat limit reached. Try again later.','சிறிது நேரம் கழித்து முயலவும்.'):res.status===400?tr('Use a short question without links or contact details.','இணைப்புகள் இல்லாமல் கேளுங்கள்.'):tr('Chat unavailable.','இப்போது உரையாட முடியவில்லை.');
     if(res.status===401)status.append(link(tr('Sign in ↗','உள்நுழைக ↗'),'/kit/library'));return
    }
    const data=await res.json();if(data.ref!==ref||data.language!==language.value)throw Error();
    if(data.outside){status.textContent=tr('Let’s stay with this passage. What would it mean in your day?','இந்தப் பாடலுக்கு வருவோம். இது உங்கள் நாளில் எப்படிப் பொருந்தும்?');return}
    if(!data.text)throw Error();
    status.textContent='';memory=messages;q.value='';turn(question,data.text,ref,tr('Krishna Guide · Reflection','கிருஷ்ண வழிகாட்டி · சிந்தனை'))
   }catch{status.textContent=tr('Please try again later.','பிறகு முயலுங்கள்.')}
   finally{lock(false);if(status.textContent&&log.isConnected)status.scrollIntoView({block:'nearest'})}
  }
  dialog.addEventListener('close',()=>{memory=[];if(log.isConnected)box.replaceChildren()},{once:true})
 }
 $('#explain').onclick=()=>explainVerse(book?rows[pos].bg:ik?bridges[parseInt(rows[pos].ref)-1][0]:rows[pos].ref,tamil?"ta":"en");
 guide.textContent='Krishna Guide ↗';guide.onclick=()=>$('#explain').click();

}

async function init(){
 if(book){
   const result=await fetch('/krishnaverse/gita.json');if(!result.ok)throw Error();
   edition=new Map((await result.json()).rows.map(r=>[r.ref,r]));
   rows=pairs.map(([ref,bg,en,ta])=>({ref,bg,uid:storage+'-'+ref,theme:bg,get title(){return titles[parseInt(ref)-1][+tamil]},get question(){return words(en,ta)}}))
 }else if(!ik){
   const res=await fetch('/krishnaverse/gita.json');if(!res.ok)throw Error();
   rows=(await res.json()).rows;if(rows.length!==701)throw Error();
   rows.forEach(r=>{r.uid=storage+'-'+r.ref;r.title=themes[parseInt(r.ref)-1]});
   $('#source').textContent='Edition & notes';$('#find').placeholder='Verse or words · 2.47';$('#find').setAttribute('aria-label','Find a verse or words');
   $('#prev').ariaLabel='Previous verse';$('#next').ariaLabel='Next verse';

   $('#sky').ariaLabel='Three-dimensional chapter atlas';

 }else rows=themes.flatMap(([title,q],j)=>lenses.map((theme,k)=>{
   const ref=(j+1)+'.'+(k+1);
   return {title,ref,theme,uid:storage+'-'+ref,question:[q,...invitations[j]][k]};
 }));


 connect();weave();guideInit();chapters=Array.from({length:themes.length},(_,j)=>rows.flatMap((r,i)=>parseInt(r.ref)===j+1?[i]:[]));
 try{let prior=new Set(JSON.parse(localStorage.getItem(storage)||'[]'));saved=new Set(rows.filter(r=>prior.has(r.uid)).map(r=>r.uid))}catch{}
 $(ik?'#ik':'#bg').setAttribute('aria-current','page');
 $('#status').hidden=true;$('main').hidden=false;
 $('#counts').textContent=book?'IK · Infinite Krishna':chapters.length+' '+section+'s · '+rows.length+' '+unit+'s';
 $('#slider').max=rows.length;$('#slider').oninput=e=>select(+e.target.value-1,false);$('#slider').onchange=()=>select(pos);
 $('#prev').onclick=()=>select(pos-1);$('#next').onclick=()=>select(pos+1);
 $('#choose').onclick=()=>browse(parseInt(rows[pos].ref)-1);
 $('form').onsubmit=e=>{
   e.preventDefault();const q=$('#find').value.trim().toLowerCase().replace(':','.');
   const i=rows.findIndex(r=>r.ref===q);
   if(i>=0){select(i);$('#find').value='';return}
   const matches=q?rows.filter(r=>(ik?r.title+' '+r.question:r.sa+' '+r.en).toLowerCase().includes(q)):[];
   if(!matches.length){$('#error').textContent=words('No matching '+unit+'.','பொருத்தம் இல்லை.');return}
   show(matches.length+' matches');for(const r of matches)box.append(makeButton(r.ref+' · '+(ik?r.question:r.en).slice(0,78)+'…',()=>select(rows.indexOf(r))))
 };
 $('#save').onclick=()=>{let k=rows[pos].uid;if(saved.has(k))saved.delete(k);else saved.add(k);select(pos,false);try{localStorage.setItem(storage,JSON.stringify([...saved]))}catch{$('#error').textContent='Session only.'}};
 $('#saved').onclick=()=>{show('Saved in '+name);if(!saved.size)box.append(el('p','Save a favourite to return to it here.'));rows.forEach((r,i)=>{if(saved.has(r.uid))box.append(makeButton(r.ref,()=>select(i)))})};
 $('#source').onclick=()=>{if(!ik){show('The 1922 edition');box.append(el('p','The Bhagavad-Gita · Annie Besant, fourth edition. This edition counts Arjuna’s opening question as 13.1, giving 701 verses. Other editions can differ by one in this chapter.'),el('p','English Wikisource contributors · CC BY-SA 4.0. We grouped text by Sanskrit numbering, normalised spacing and omitted notes and English number labels. The English labels at 17.19 and 18.14 repeat the following number. Chapter headings are editorial.'),el('p','Paired readings offer one interpretation of two verses. The smaller links trace words in the English translation. From any other verse, follow the chapter invitation to begin a pair.'),link('View the edition ↗','https://en.wikisource.org/wiki/Bhagavad-Gita_(Besant_4th)'),link('Adapted transcription · CC BY-SA 4.0 ↗','https://creativecommons.org/licenses/by-sa/4.0/'));return}show('About this atlas');box.append(el('p','Choose a petal and take a question into your day. Notice a moment, reconsider it, then try one small act.'),el('p','Follow a golden thread to another theme, or save a reflection here to revisit it later.'))};
 arrange();pathsInit();window.onhashchange=resolve;window.onpopstate=resolve;resolve();
 try{await universe(await import('./three.module.min.js'))}catch{flat()}
}
function flat(){
 draw=()=>{};stage.className='flat';stage.replaceChildren(...chapters.map((a,j)=>makeButton(String(j+1),()=>browse(j))));$('.tools').hidden=true;$('.tools').remove();$('#tip').textContent='3D unavailable. Use the index to browse.';$('#key').textContent='Choose a '+section
}
async function universe(T){
 const phone=matchMedia('(max-width: 680px)').matches;
 const canvas=$('canvas'),renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'low-power'});
 const camera=new T.PerspectiveCamera(39,1,.1,100),scene=new T.Scene(),lotus=new T.Group();
 scene.add(lotus);camera.position.z=12;
 const TAU=2*Math.PI,N=chapters.length,C=ik?0xff6090:0x52beff,G=ik?0xffad71:0xffda87;
 const points=[],wires=[],glints=[],tips=[],labels=[],tints=[],dust=[];
 const vec=(a,r,z)=>new T.Vector3(Math.cos(a)*r,Math.sin(a)*r,z);
 function petal(j,t,k){
  const s=Math.sin(Math.PI*t),angle=Math.PI/2-j*TAU/N+.20*s+Math.sin(t*TAU)*.047+k*s*.94*Math.PI/N;
  if(ik)return vec(Math.PI/2-j*TAU/N-.17*s+k*Math.pow(s,.65)*.32,.30+2.87*t,1.28*s*(1-k*k)-.28*t);
  return vec(angle,.36+2.84*t+.06*s*k,1.06*s*(1-k*k)+.43*Math.sin(t*TAU+j*TAU*3/N)-.48*t)
 }
 function path(array,fn,n=phone?32:54){let last=fn(0);for(let i=1;i<=n;i++){const next=fn(i/n);array.push(last,next);last=next}}
 function lines(arr,color,opacity,group=lotus){
 let obj=new T.LineSegments(new T.BufferGeometry().setFromPoints(arr),new T.LineBasicMaterial({color,opacity,transparent:true,blending:T.AdditiveBlending,depthWrite:false}));group.add(obj);return obj}
 for(let j=0;j<N;j++){
  for(let k=-5;k<=5;k++)path(Math.abs(k)===5?glints:wires,t=>petal(j,t,k/5));
  const idx=chapters[j];let prior;
  idx.forEach((i,k)=>{
    let t=.045+.92*(k+.5)/idx.length,p=petal(j,t,.65*Math.sin(t*TAU*2.5));
    points[i]=p;if(prior)wires.push(prior,p);prior=p;
    tints.push(...new T.Color(k%6===0?G:C).toArray())
  });
  tips.push(vec(Math.PI/2-j*TAU/N,3.63,0));
  const tag=makeButton(String(j+1),()=>select(idx[0]));tag.tabIndex=-1;$('#tags').append(tag);labels.push(tag)
 }
 lines(wires,C,ik?.22:.16);lines(glints,C,.48);
 if(ik){
  const inner=[];
  for(let j=0;j<N;j++)for(let k=-3;k<=3;k++)path(inner,t=>{
   const s=Math.sin(Math.PI*t);return vec(Math.PI/2-(j+.5)*TAU/N+.28*s+k*.1*s,.3+1.7*t,.65+s*.56)
  });
  lines(inner,G,.35)
 }
 const ornaments=[];
 for(let radius of [.46,.54,3.30,3.38])path(ornaments,t=>vec(t*TAU,radius,0),160);
 for(let i=0;i<180;i++)ornaments.push(vec(i*TAU/180,3.30,0),vec(i*TAU/180,i%5?3.33:3.38,0));
 lines(ornaments,G,.34);
 const ring=new T.Group();lotus.add(ring);let arcs=[];
 for(let j=0;j<8;j++)path(arcs,t=>vec(t*TAU+j*TAU/8,.48+.17*Math.cos(t*TAU),.48*Math.sin(t*TAU)),42);
 lines(arcs,G,.22,ring);
 function sprites(pts,colors,size,alpha,group=lotus){
  let geo=new T.BufferGeometry().setFromPoints(pts);geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  let shader=new T.ShaderMaterial({vertexColors:true,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
  uniforms:{size:{value:size},alpha:{value:alpha}},
  vertexShader:'uniform float size;varying vec3 tone;void main(){tone=color;vec4 p=modelViewMatrix*vec4(position,1.);gl_PointSize=size*12./(-p.z);gl_Position=projectionMatrix*p;}',
  fragmentShader:'varying vec3 tone;uniform float alpha;void main(){float d=length(gl_PointCoord-.5)*2.;float a=exp(-6.*d*d)*.38+exp(-85.*d*d);gl_FragColor=vec4(tone,alpha*a);}'});
  const obj=new T.Points(geo,shader);group.add(obj);return obj
 }
 const stars=sprites(points,tints,16,1);
 const sun=sprites([new T.Vector3(0,0,.32)],[1,.65,.22],110,1.7);
 const marker=sprites([new T.Vector3()],[1,.72,.36],68,2);
 let seed=31;const rand=()=>((seed=seed*16807%2147483647)/2147483647);
 for(let i=0;i<(phone?420:980);i++)dust.push(vec(TAU*rand(),1+rand()*9,rand()*7-5));
 const field=sprites(dust,dust.flatMap(()=>[.44,.69,.91]),5,.6,scene);
 const focus=lines([],G,.78);
 let zoom=1,pitch=-.32,spin=-.10,raf=0,last=0,drag=null,disposed=false,shown=true,play=!matchMedia('(prefers-reduced-motion: reduce)').matches;
 function resize(){
  const w=stage.clientWidth,h=stage.clientHeight;if(!w||!h)return;
  const dpr=Math.min(devicePixelRatio,phone?1.35:1.65,1300/Math.max(w,h));
  renderer.setPixelRatio(dpr);renderer.setSize(w,h,false);camera.aspect=w/h;camera.zoom=Math.min(1,w/h)*zoom;camera.updateProjectionMatrix();
  [stars,sun,marker,field].forEach((s,i)=>s.material.uniforms.size.value=[ik?23:15,125,76,5][i]*dpr*Math.min(1.3,Math.min(w,h)/560));
  schedule()
 }
 const temp=new T.Vector3();
 const motion=matchMedia('(prefers-reduced-motion: reduce)');
 motion.addEventListener('change',()=>{if(motion.matches){play=false;toggle()}});
 function schedule(){if(!disposed&&!raf&&shown&&!document.hidden)raf=requestAnimationFrame(frame)}
 function frame(now){
  raf=0;if(disposed||!shown||document.hidden)return;
  if(phone&&play&&!drag&&last&&now-last<31){schedule();return}
  let dt=Math.min(50,now-last)/1000;last=now;
  if(play&&!drag){spin+=dt*.048;ring.rotation.z+=dt*.24;field.rotation.z-=dt*.009}
  lotus.rotation.set(pitch,.12,spin);
  const pulse=play&&!motion.matches?Math.sin(now*.002):0;
  marker.material.uniforms.alpha.value=2.4+.6*pulse;
  focus.material.opacity=.72+.19*pulse;
  renderer.render(scene,camera);
  const w=canvas.clientWidth,h=canvas.clientHeight;
  for(let j=0;j<N;j++){
   const v=temp.copy(tips[j]).applyMatrix4(lotus.matrixWorld).project(camera);
   labels[j].style.translate=((v.x+1)*w/2).toFixed(1)+'px '+((1-v.y)*h/2).toFixed(1)+'px'
  }
  if(play&&!drag)schedule()
 }
 draw=()=>{
  let ch=parseInt(rows[pos].ref)-1,arr=[];
  for(let k=-5;k<=5;k++)path(arr,t=>petal(ch,t,k/5));
  if(walk)for(const id of new Set(walk.ids.slice(0,walk.j).map(r=>parseInt(r)-1))){
    if(id!==ch)for(const k of [-1,1])path(arr,t=>petal(id,t,k))
  }
  focus.geometry.dispose();focus.geometry=new T.BufferGeometry().setFromPoints(arr);
  marker.position.copy(points[pos]);labels.forEach((e,i)=>e.className=i===ch?'current':'');schedule()
 };
 const toggle=()=>{anim.textContent=play?'Pause':'Rotate';schedule()};
 anim.onclick=()=>{play=!play;toggle()};
 $('#plus').onclick=()=>{zoom=Math.min(2.6,zoom*1.2);resize()};
 $('#minus').onclick=()=>{zoom=Math.max(.65,zoom/1.2);resize()};
 $('#reset').onclick=()=>{zoom=1;pitch=-.32;spin=-.1;resize()};
 canvas.onpointerdown=e=>{drag={x:e.clientX,y:e.clientY,spin,pitch};canvas.setPointerCapture(e.pointerId)};
 canvas.onpointermove=e=>{if(!drag)return;spin=drag.spin+(e.clientX-drag.x)*.009;pitch=Math.min(1.28,Math.max(-1.28,drag.pitch+(e.clientY-drag.y)*.008));schedule()};
 canvas.onpointercancel=()=>{drag=null;schedule()};
 canvas.onpointerup=e=>{
  if(drag&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<6){
   let rect=canvas.getBoundingClientRect(),best=18,idx=-1;
   points.forEach((p,i)=>{let q=temp.copy(p).applyMatrix4(lotus.matrixWorld).project(camera),dist=Math.hypot((q.x+1)*rect.width/2+rect.left-e.clientX,(1-q.y)*rect.height/2+rect.top-e.clientY);if(dist<best){best=dist;idx=i}});
   if(idx>=0)select(idx)
  }
  drag=null;schedule()
 };
 canvas.addEventListener('webglcontextlost',()=>{disposed=true;cancelAnimationFrame(raf);flat()});
 new ResizeObserver(resize).observe(stage);
 new IntersectionObserver(entries=>{shown=entries[0].isIntersecting;schedule()}).observe(stage);
 document.addEventListener('visibilitychange',schedule);
 resize();draw();toggle();stage.dataset.render='webgl'
}
init().catch(()=>{$('#status').hidden=false;$('main').hidden=true;$('#saved').disabled=true;$('#status').textContent='Unable to open the atlas. ';$('#status').append(makeButton('Retry',()=>location.reload()))});
