
        // ===== PARTICLES =====
        (function initParticles() {
            const canvas = document.getElementById('particles-canvas');
            const ctx = canvas.getContext('2d');
            let W, H;
            function resize() {
                W = canvas.width = window.innerWidth;
                H = canvas.height = window.innerHeight;
            }
            resize();
            window.addEventListener('resize', resize);

            const particleCount = 120;
            const particles = [];
            for (let i = 0; i < particleCount; i++) {
                particles.push({
                    x: Math.random() * W,
                    y: Math.random() * H,
                    vx: (Math.random() - 0.5) * 0.3,
                    vy: (Math.random() - 0.5) * 0.3,
                    r: Math.random() * 1.8 + 0.5,
                });
            }

            function draw() {
                ctx.clearRect(0, 0, W, H);
                for (let p of particles) {
                    p.x += p.vx;
                    p.y += p.vy;
                    if (p.x < 0) p.x = W;
                    if (p.x > W) p.x = 0;
                    if (p.y < 0) p.y = H;
                    if (p.y > H) p.y = 0;
                    ctx.beginPath();
                    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
                    ctx.fillStyle = 'rgba(124, 58, 237, 0.3)';
                    ctx.fill();
                }
                // draw lines
                for (let i = 0; i < particles.length; i++) {
                    for (let j = i + 1; j < particles.length; j++) {
                        const dx = particles[i].x - particles[j].x;
                        const dy = particles[i].y - particles[j].y;
                        const dist = Math.sqrt(dx * dx + dy * dy);
                        if (dist < 120) {
                            ctx.beginPath();
                            ctx.moveTo(particles[i].x, particles[i].y);
                            ctx.lineTo(particles[j].x, particles[j].y);
                            ctx.strokeStyle = `rgba(124, 58, 237, ${0.08 * (1 - dist / 120)})`;
                            ctx.lineWidth = 0.6;
                            ctx.stroke();
                        }
                    }
                }
                requestAnimationFrame(draw);
            }
            draw();
        })();

        // ===== NAVBAR SCROLL EFFECT =====
        const navbar = document.getElementById('navbar');
        window.addEventListener('scroll', () => {
            if (window.scrollY > 50) {
                navbar.classList.add('scrolled');
            } else {
                navbar.classList.remove('scrolled');
            }
        });

        // ===== HAMBURGER MENU =====
        const hamburger = document.getElementById('hamburger');
        const navLinks = document.getElementById('navLinks');
        hamburger.addEventListener('click', () => {
            navLinks.classList.toggle('open');
        });
        // close on click
        navLinks.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', () => navLinks.classList.remove('open'));
        });

        // ===== CHATBOT TOGGLE (from outside) =====
        function openChatbot() {
            document.getElementById('chatbotToggle').classList.add('open');
            document.getElementById('chatbotPanel').classList.add('open');
            document.getElementById('chatbotInput').focus();
        }

        // ===== CHATBOT LOGIC =====
        const toggle = document.getElementById('chatbotToggle');
        const panel = document.getElementById('chatbotPanel');
        const closeBtn = document.getElementById('chatbotClose');
        const messagesEl = document.getElementById('chatbotMessages');
        const inputEl = document.getElementById('chatbotInput');
        const sendBtn = document.getElementById('chatbotSend');

        const GEMINI_API_KEY = 'AQ.Ab8RN6I50DW92ZRknGuhoB_y_uyTCzgHwI9n5YwJsf0hldEgXQ';
        const GEMINI_MODELS = ['gemini-2.0-flash', 'gemini-1.5-flash', 'gemini-1.5-flash-8b'];

        const SYSTEM_PROMPT = `You are Nova, a friendly and professional AI customer service assistant for NovaTech, 
a cutting-edge technology company that provides AI-powered automation, cloud infrastructure, 
real-time analytics, enterprise security, and smart chatbot solutions. 
You help potential and existing customers with questions about NovaTech's products, services, 
pricing, and general inquiries. Be helpful, concise, and enthusiastic. 
If asked something outside your scope, politely redirect to relevant NovaTech topics. 
Keep responses under 3 paragraphs.`;

        // ===== LOCAL FALLBACK KNOWLEDGE BASE =====
        const NOVATECH_INFO = {
            name: 'NovaTech',
            founded: 2020,
            headquarters: '451 Innovation Drive, San Francisco, CA 94107',
            team: '500+ team members across 6 global offices',
            clients: '10,000+ businesses across 40+ countries',
            funding: '$120M+ in funding from top-tier VCs',
            satisfaction: '98% client satisfaction rate',
            uptime: '99.9% uptime guarantee',
            carbon: 'Carbon-neutral operations since 2023',
            products: [
                'AI-Powered Automation — automate repetitive workflows with intelligent agents',
                'Real-Time Analytics — dashboards tracking KPIs, customer behavior, and market trends',
                'Cloud Infrastructure — secure, high-availability global deployment',
                'Enterprise Security — bank-grade encryption, SOC 2 compliance, zero-trust architecture',
                'Smart Chatbots — 24/7 conversational AI agents for customer support',
                'API Ecosystem — integrate with 500+ tools and services',
            ],
            pricing: 'We offer flexible pricing plans tailored to your business size. Contact our sales team at hello@novatech.io for a custom quote.',
            support: '24/7 AI support via our Nova chatbot. Enterprise customers also get dedicated account managers and priority phone support.',
            phone: '+1 (800) 555-NOVA',
            email: 'hello@novatech.io',
            hours: 'Mon – Fri: 9 AM – 6 PM PST',
        };

        function getFallbackResponse(userText) {
            const t = userText.toLowerCase();

            // Greetings
            if (/\b(hi|hello|hey|howdy|good morning|good afternoon|good evening)\b/.test(t)) {
                return 'Hi there! \u{1F44B} I\'m Nova, your AI assistant at NovaTech. How can I help you today? I can answer questions about our AI platform, cloud infrastructure, analytics, security solutions, and more!';
            }

            // How are you
            if (/\bhow are you|how\'s it going|how do you do\b/.test(t)) {
                return 'I\'m doing great, thanks for asking! \u{1F60A} I\'m here and ready to help you learn all about NovaTech\'s products and services. What would you like to know?';
            }

            // Thanks
            if (/\b(thanks|thank you|appreciate it|thx)\b/.test(t)) {
                return 'You\'re very welcome! \u{1F44D} If you have any more questions about NovaTech or our solutions, don\'t hesitate to ask. I\'m here 24/7!';
            }

            // Company info
            if (/\b(about|who are you|tell me about|company|what is novatech)\b/.test(t) && !/\b(product|service|feature|pricing|price|cost)\b/.test(t)) {
                return `NovaTech was founded in 2020 and has grown into a global technology partner serving ${NOVATECH_INFO.clients}. We have ${NOVATECH_INFO.team} and are backed by ${NOVATECH_INFO.funding}. Our mission is to democratize access to cutting-edge AI and cloud infrastructure — giving every organization the tools they need to compete in the digital age. We\'re also proud to be ${NOVATECH_INFO.carbon}.`;
            }

            // Products / features / services
            if (/\b(product|service|feature|what do you do|solutions|offer|capabilit)/.test(t)) {
                return `NovaTech offers six core solutions:\n\n${NOVATECH_INFO.products.map((p, i) => (i + 1) + '. ' + p).join('\n')}\n\nWhich one would you like to learn more about?`;
            }

            // Specific products
            if (/\b(ai|artificial intelligence|automation|automate)\b/.test(t) && !/\b(analytics|cloud|security|chatbot|api)\b/.test(t)) {
                return 'Our AI-Powered Automation platform uses intelligent agents that learn, adapt, and scale with your business. It automates repetitive workflows, reduces operational costs, and frees your team to focus on high-impact work. Many of our clients see a 40%+ reduction in operational costs within the first quarter!';
            }
            if (/\b(analytics|dashboard|kpi|trend|insight|data)\b/.test(t) && !/\b(ai|automation|cloud|security|chatbot|api)\b/.test(t)) {
                return 'Our Real-Time Analytics platform gives you instant insights with customizable dashboards that track KPIs, customer behavior, and market trends. You can spot trends and act on them in minutes rather than weeks. It seamlessly integrates with your existing data sources.';
            }
            if (/\b(cloud|infrastructure|deploy|hosting|scale|server)\b/.test(t) && !/\b(ai|analytics|security|chatbot|api)\b/.test(t)) {
                return 'NovaTech\'s Cloud Infrastructure platform lets you deploy globally in seconds. It\'s built for high availability with 99.9% uptime guarantee, automatic scaling, and enterprise-grade security. Whether you\'re a startup or a Fortune 500 company, our cloud platform grows with you.';
            }
            if (/\b(security|secure|encryption|compliance|protect|soc|zero.trust)\b/.test(t) && !/\b(ai|analytics|cloud|chatbot|api)\b/.test(t)) {
                return 'Our Enterprise Security suite includes bank-grade encryption, SOC 2 compliance, and a zero-trust architecture. We protect your data with the highest industry standards, giving you peace of mind to focus on what matters most — growing your business.';
            }
            if (/\b(chatbot|chat|conversation|support|nova|assistant|agent)\b/.test(t) && !/\b(ai|analytics|cloud|security|api)\b/.test(t)) {
                return 'Our Smart Chatbot solutions let you deploy conversational AI agents that provide 24/7 customer support. They\'re easy to integrate, highly customizable, and can handle everything from FAQ to complex troubleshooting. In fact, you\'re talking to one right now! \u{1F60A}';
            }
            if (/\b(api|integration|connect|sdk|developer|ecosystem)\b/.test(t)) {
                return 'Our API Ecosystem allows you to integrate with 500+ tools and services. We provide comprehensive documentation, SDKs in multiple languages, and developer-friendly endpoints. Our RESTful APIs are designed for reliability and ease of use.';
            }

            // Pricing
            if (/\b(pricing|price|cost|plan|subscription|how much|fee|budget)\b/.test(t)) {
                return NOVATECH_INFO.pricing;
            }

            // Support / contact
            if (/\b(contact|reach|phone|email|call|address|office|location|support|help desk|get in touch)\b/.test(t)) {
                return `Here\'s how you can reach us:\n\n\u{1F4E7} Email: ${NOVATECH_INFO.email}\n\u{1F4DE} Phone: ${NOVATECH_INFO.phone}\n\u{1F4CD} Address: ${NOVATECH_INFO.headquarters}\n\u{1F552} Hours: ${NOVATECH_INFO.hours}\n\nYou can also explore more right here on our website!`;
            }

            // Careers / jobs
            if (/\b(career|job|hiring|position|role|work|join|team|apply)\b/.test(t)) {
                return 'NovaTech is always looking for talented individuals to join our team! We have openings across engineering, design, sales, and support. Visit the Careers section of our website or email careers@novatech.io to learn more about current opportunities.';
            }

            // Clients / customers
            if (/\b(client|customer|who uses|case study|testimonial|result)\b/.test(t)) {
                return `We serve ${NOVATECH_INFO.clients}, from Fortune 500 companies to innovative startups. Our clients consistently report reduced costs, faster time-to-market, and improved customer satisfaction. You can read testimonials from our clients on our website!`;
            }

            // Goodbye
            if (/\b(bye|goodbye|see you|talk later|cya)\b/.test(t)) {
                return 'It was great chatting with you! \u{1F44B} Feel free to come back anytime if you have more questions about NovaTech. Have a wonderful day!';
            }

            // Default / didn't understand
            return `I\'m happy to help you learn about NovaTech! Here are some things I can tell you about:\n\n\u{1F4A1} Our products and features\n\u{20AC} Pricing information\n\u{1F3ED} About NovaTech\n\u{1F4DE} Contact and support\n\u{1F465} Client success stories\n\nJust ask me anything!`;
        }

        let conversationHistory = [];
        let useLocalFallback = false;

        function addMessage(text, isUser) {
            const div = document.createElement('div');
            div.className = `message ${isUser ? 'user' : 'bot'}`;
            div.textContent = text;
            messagesEl.appendChild(div);
            messagesEl.scrollTop = messagesEl.scrollHeight;
        }

        function showTyping() {
            const div = document.createElement('div');
            div.className = 'message bot';
            div.id = 'typingIndicator';
            div.innerHTML = '<div class="typing-dots"><span></span><span></span><span></span></div>';
            messagesEl.appendChild(div);
            messagesEl.scrollTop = messagesEl.scrollHeight;
        }

        function hideTyping() {
            const el = document.getElementById('typingIndicator');
            if (el) el.remove();
        }

        function isQuotaError(data) {
            const msg = JSON.stringify(data).toLowerCase();
            return msg.includes('quota exceeded') || msg.includes('rate limit') || msg.includes('resource exhausted');
        }

        async function tryGeminiAPI(modelIndex) {
            if (modelIndex >= GEMINI_MODELS.length) return null;
            const model = GEMINI_MODELS[modelIndex];
            const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${GEMINI_API_KEY}`;

            const body = {
                systemInstruction: {
                    parts: [{ text: SYSTEM_PROMPT }]
                },
                contents: conversationHistory,
                generationConfig: {
                    temperature: 0.7,
                    topP: 0.9,
                    maxOutputTokens: 512,
                },
                safetySettings: [
                    { category: 'HARM_CATEGORY_HARASSMENT', threshold: 'BLOCK_NONE' },
                    { category: 'HARM_CATEGORY_HATE_SPEECH', threshold: 'BLOCK_NONE' },
                    { category: 'HARM_CATEGORY_SEXUALLY_EXPLICIT', threshold: 'BLOCK_NONE' },
                    { category: 'HARM_CATEGORY_DANGEROUS_CONTENT', threshold: 'BLOCK_NONE' },
                ]
            };

            const res = await fetch(url, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(body),
            });

            const data = await res.json();

            if (!res.ok) {
                if (isQuotaError(data)) {
                    // Try next model
                    return await tryGeminiAPI(modelIndex + 1);
                }
                throw new Error(data?.error?.message || `HTTP ${res.status}`);
            }

            const reply = data?.candidates?.[0]?.content?.parts?.[0]?.text;
            if (reply) {
                return reply;
            }
            return null;
        }

        async function sendMessage() {
            const text = inputEl.value.trim();
            if (!text) return;
            inputEl.value = '';
            sendBtn.disabled = true;
            addMessage(text, true);
            conversationHistory.push({ role: 'user', parts: [{ text }] });
            showTyping();

            try {
                let reply;

                if (useLocalFallback) {
                    // Simulate a short delay so the typing indicator shows
                    await new Promise(r => setTimeout(r, 400 + Math.random() * 600));
                    hideTyping();
                    reply = getFallbackResponse(text);
                } else {
                    reply = await tryGeminiAPI(0);
                    hideTyping();

                    if (!reply) {
                        // All models exhausted quota — switch to local mode permanently
                        useLocalFallback = true;
                        addMessage('I\'m currently experiencing high demand on my AI servers, so I\'ll be answering from my local knowledge base from now on! I still know everything about NovaTech. \u{1F916}', false);
                        reply = getFallbackResponse(text);
                    }
                }

                addMessage(reply, false);
                conversationHistory.push({ role: 'model', parts: [{ text: reply }] });

                // Trim conversation if too long
                if (conversationHistory.length > 40) {
                    conversationHistory = conversationHistory.slice(-30);
                }
            } catch (err) {
                hideTyping();
                // If we haven't tried fallback yet, switch to local mode permanently
                if (!useLocalFallback) {
                    useLocalFallback = true;
                    const fallbackReply = getFallbackResponse(text);
                    addMessage('I\'m currently experiencing high demand on my AI servers — switching to local mode! I still know everything about NovaTech. \u{1F916}\n\n' + fallbackReply, false);
                    conversationHistory.push({ role: 'model', parts: [{ text: fallbackReply }] });
                } else {
                    addMessage('I\'m sorry, I encountered an error. Please try again.', false);
                }
            } finally {
                sendBtn.disabled = false;
                inputEl.focus();
            }
        }

        // Chatbot event listeners
        toggle.addEventListener('click', () => {
            const isOpen = panel.classList.contains('open');
            panel.classList.toggle('open');
            toggle.classList.toggle('open');
            if (!isOpen) inputEl.focus();
        });

        closeBtn.addEventListener('click', () => {
            panel.classList.remove('open');
            toggle.classList.remove('open');
        });

        sendBtn.addEventListener('click', sendMessage);
        inputEl.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') sendMessage();
        });

        // ===== SCROLL REVEAL ANIMATIONS =====
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.style.opacity = '1';
                    entry.target.style.transform = 'translateY(0)';
                }
            });
        }, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });

        document.querySelectorAll('.feature-card, .testimonial-card, .about-card').forEach(el => {
            el.style.opacity = '0';
            el.style.transform = 'translateY(24px)';
            el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
            observer.observe(el);
        });

        // Trigger check for already visible
        setTimeout(() => {
            document.querySelectorAll('.feature-card, .testimonial-card, .about-card').forEach(el => {
                const rect = el.getBoundingClientRect();
                if (rect.top < window.innerHeight) {
                    el.style.opacity = '1';
                    el.style.transform = 'translateY(0)';
                }
            });
        }, 200);
    