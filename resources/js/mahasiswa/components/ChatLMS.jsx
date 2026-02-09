import { useEffect, useRef, useState } from "react";
import axios from "axios";
import EmojiPicker from "emoji-picker-react";

export default function ChatLMS() {
    // ================= INIT =================
    const app = document.getElementById("app");
    const kodeMatkul = app?.dataset?.kodematkul;
    const user = app?.dataset?.user ? JSON.parse(app.dataset.user) : null;
    const matkulInfo = app?.dataset?.matkulInfo ? JSON.parse(app.dataset.matkulInfo) : null;

    // ================= STATE =================
    const [messages, setMessages] = useState([]);
    const [text, setText] = useState("");
    const [online, setOnline] = useState(false);
    const [typingUser, setTypingUser] = useState(null);
    const [showEmoji, setShowEmoji] = useState(false);
    const [isLoading, setIsLoading] = useState(true);

    const bottomRef = useRef(null);
    const typingTimeout = useRef(null);
    const typingRequest = useRef(null);

    // ================= LOAD CHAT LAMA =================
    useEffect(() => {
        if (!kodeMatkul) return;

        setIsLoading(true);
        axios
            .get(`/mahasiswa/chat/${kodeMatkul}/messages`)
            .then(res => {
                setMessages(res.data);
                setIsLoading(false);
            })
            .catch(() => {
                setIsLoading(false);
            });
    }, [kodeMatkul]);

    // ================= REALTIME =================
    useEffect(() => {
        if (!window.Echo || !kodeMatkul || !user) return;

        const pusher = window.Echo.connector?.pusher;
        if (pusher) {
            pusher.connection.bind("connected", () => setOnline(true));
            pusher.connection.bind("disconnected", () => setOnline(false));
        }

        const channel = window.Echo.channel(`chat.${kodeMatkul}`);

        channel
            .listen(".chat-message", (e) => {
                if (!e?.chat) return;
                setMessages(prev => [...prev, e.chat]);
            })
            .listen(".typing", (e) => {
                if (!e?.user || e.user.id === user.id) return;

                setTypingUser(e.user.name);
                clearTimeout(typingTimeout.current);
                typingTimeout.current = setTimeout(() => {
                    setTypingUser(null);
                }, 1500);
            });

        return () => {
            window.Echo.leave(`chat.${kodeMatkul}`);
        };
    }, [kodeMatkul, user]);

    // ================= AUTO SCROLL =================
    useEffect(() => {
        if (messages.length > 0) {
            setTimeout(() => {
                bottomRef.current?.scrollIntoView({ behavior: "smooth" });
            }, 100);
        }
    }, [messages]);

    // ================= SEND MESSAGE =================
    const sendMessage = async () => {
        if (!text.trim() || !kodeMatkul) return;

        const temp = text;
        setText("");
        setShowEmoji(false);

        try {
            await axios.post("/mahasiswa/chat/send", {
                kode_matkul: kodeMatkul,
                message: temp
            });
        } catch (e) {
            console.error("Error sending message:", e);
        }
    };

    // ================= TYPING =================
    const handleTyping = (value) => {
        setText(value);

        clearTimeout(typingRequest.current);
        typingRequest.current = setTimeout(() => {
            axios.post("/mahasiswa/chat/typing", {
                kode_matkul: kodeMatkul
            }).catch(() => {});
        }, 300);
    };

    // ================= AVATAR HELPER =================
    const avatar = (foto) =>
        foto ? `/storage/${foto}` : "/images/default-avatar.png";

    // ================= FORMAT TIME =================
    const formatTime = (dateString) => {
        const date = new Date(dateString);
        return date.toLocaleTimeString("id-ID", {
            hour: "2-digit",
            minute: "2-digit"
        });
    };

    return (
        <section className="chat-section mk-section">
            <div className="chat-container">
                {/* HEADER */}
                <div className="chat-header">
                    <div className="chat-header-info">
                        <div className="chat-matkul-title">
                            <i className="fas fa-comments chat-header-icon"></i>
                            <div>
                                <h4>Forum Diskusi</h4>
                                <div className="chat-matkul-subtitle">
                                    {matkulInfo ? (
                                        <>
                                            <span className="chat-matkul-code">{matkulInfo.kode_mata_kuliah}</span>
                                            <span className="chat-matkul-name">{matkulInfo.nama_mata_kuliah}</span>
                                            {matkulInfo.dosen && (
                                                <span className="chat-dosen-info">
                                                    <i className="fas fa-user-tie"></i>
                                                    {matkulInfo.dosen.nama}
                                                </span>
                                            )}
                                        </>
                                    ) : (
                                        <span className="chat-matkul-code">{kodeMatkul}</span>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                    
                    <div className="chat-status">
                        <div className={`status-dot ${online ? "online" : "offline"}`}></div>
                        <span>{online ? "Online" : "Offline"}</span>
                    </div>
                </div>

                {/* CHAT MESSAGES */}
                <div className="chat-messages-wrapper">
                    {isLoading ? (
                        <div className="chat-loading">
                            <div className="spinner-border text-primary" role="status">
                                <span className="visually-hidden">Loading...</span>
                            </div>
                            <p>Memuat pesan...</p>
                        </div>
                    ) : messages.length === 0 ? (
                        <div className="chat-empty-state">
                            <div className="chat-empty-icon">
                                <i className="far fa-comment-alt"></i>
                            </div>
                            <h5>Belum ada diskusi</h5>
                            <p>Jadilah yang pertama memulai percakapan di forum ini</p>
                        </div>
                    ) : (
                        <div className="chat-messages">
                            {messages.map((m, i) => {
                                const me = m.user?.id === user?.id;
                                const showAvatar = i === 0 || 
                                    messages[i-1]?.user?.id !== m.user?.id ||
                                    new Date(m.created_at) - new Date(messages[i-1]?.created_at) > 600000;

                                return (
                                    <div
                                        key={i}
                                        className={`chat-message-item ${me ? "outgoing" : "incoming"} ${showAvatar ? "show-avatar" : ""}`}
                                    >
                                        {!me && showAvatar && (
                                            <div className="chat-message-avatar">
                                                <img
                                                    src={avatar(m.user?.foto)}
                                                    alt={m.user?.name}
                                                    className="avatar-img"
                                                />
                                            </div>
                                        )}
                                        
                                        <div className="chat-message-content">
                                            {!me && showAvatar && (
                                                <div className="chat-message-sender">
                                                    {m.user?.name}
                                                </div>
                                            )}
                                            
                                            <div className="chat-message-bubble">
                                                <div className="chat-message-text">
                                                    {m.message}
                                                </div>
                                                <div className="chat-message-time">
                                                    {formatTime(m.created_at)}
                                                </div>
                                            </div>
                                        </div>
                                        
                                        {me && showAvatar && (
                                            <div className="chat-message-avatar">
                                                <img
                                                    src={avatar(user?.foto)}
                                                    alt="You"
                                                    className="avatar-img"
                                                />
                                            </div>
                                        )}
                                    </div>
                                );
                            })}
                            <div ref={bottomRef} />
                        </div>
                    )}

                    {/* TYPING INDICATOR */}
                    {typingUser && (
                        <div className="typing-indicator">
                            <div className="typing-dots">
                                <span></span>
                                <span></span>
                                <span></span>
                            </div>
                            <span className="typing-text">
                                <strong>{typingUser}</strong> sedang mengetik...
                            </span>
                        </div>
                    )}
                </div>

                {/* CHAT INPUT */}
                <div className="chat-input-area">
                    <div className="chat-input-wrapper">
                        <button
                            type="button"
                            className="chat-emoji-btn"
                            onClick={() => setShowEmoji(!showEmoji)}
                        >
                            <i className="far fa-smile"></i>
                        </button>

                        {showEmoji && (
                            <div className="emoji-picker-container">
                                <EmojiPicker
                                    onEmojiClick={(emojiData) =>
                                        setText(prev => prev + emojiData.emoji)
                                    }
                                    height={350}
                                    width={300}
                                />
                            </div>
                        )}

                        <input
                            type="text"
                            className="chat-text-input"
                            value={text}
                            onChange={e => handleTyping(e.target.value)}
                            onKeyDown={e => e.key === "Enter" && sendMessage()}
                            placeholder="Ketik pesan Anda di sini..."
                        />

                        <button
                            className="chat-send-btn"
                            onClick={sendMessage}
                            disabled={!text.trim()}
                        >
                            <i className="fas fa-paper-plane"></i>
                        </button>
                    </div>
                </div>
            </div>

            <style jsx>{`
                /* FIX UNTUK NAVBAR TETAP DI ATAS */
                .chat-section {
                    min-height: calc(100vh - 70px); /* Mengurangi tinggi navbar */
                    background: #f8f9fa; /* Background solid untuk kontras */
                    padding-top: 70px; /* Padding untuk navbar fixed */
                    margin: 0;
                    position: relative;
                    z-index: 1;
                    overflow: hidden;
                      padding: 100px 0;
    background:
        radial-gradient(circle at 1px 1px, rgba(128,0,128,.18) 1px, transparent 0),
        linear-gradient(180deg, rgba(128,0,128,.12), rgba(128,0,128,.04));
    background-size: 22px 22px, cover;
                }
                
                /* BACKGROUND DENGAN BANYAK TITIK-TITIK UNGU - LEBIH PADAT */
                .chat-section::before {
                    content: "";
                    position: fixed;
                    top: 70px; /* Mulai dari bawah navbar */
                    left: 0;
                    right: 0;
                    bottom: 0;
                    background-image: 
                        radial-gradient(circle at 15px 15px, rgba(123, 44, 191, 0.08) 1.5px, transparent 1.5px),
                        radial-gradient(circle at 30px 30px, rgba(123, 44, 191, 0.06) 1.2px, transparent 1.2px),
                        radial-gradient(circle at 45px 45px, rgba(123, 44, 191, 0.04) 1px, transparent 1px),
                        radial-gradient(circle at 60px 60px, rgba(123, 44, 191, 0.02) 0.8px, transparent 0.8px);
                    background-size: 50px 50px, 60px 60px, 70px 70px, 80px 80px;
                    background-position: 0 0, 10px 10px, 20px 20px, 30px 30px;
                    opacity: 0.5; /* Lebih terlihat */
                    pointer-events: none;
                    z-index: -1;
                    animation: dotsFloat 20s infinite linear;
                }
                
                /* KONTAINER CHAT DENGAN TRANSPARANSI TINGGI */
                .chat-container {
                    max-width: 1200px;
                    margin: 0 auto;
                    background: rgba(255, 255, 255, 0.85); /* Lebih transparan */
                    backdrop-filter: blur(15px); /* Blur lebih kuat */
                    border-radius: 20px;
                    box-shadow: 
                        0 10px 40px rgba(0, 0, 0, 0.08),
                        inset 0 1px 0 rgba(255, 255, 255, 0.8); /* Inner glow */
                    overflow: hidden;
                    height: calc(85vh - 70px); /* Sesuaikan tinggi */
                    display: flex;
                    flex-direction: column;
                    border: 1px solid rgba(123, 44, 191, 0.15); /* Border lebih terlihat */
                    position: relative;
                    z-index: 2;
                }
                
                /* HEADER - TRANSPARAN DENGAN GLASS EFFECT */
                .chat-header {
                    background: linear-gradient(135deg, 
                        rgba(123, 44, 191, 0.95) 0%, 
                        rgba(90, 24, 154, 0.95) 100%);
                    color: white;
                    padding: 1.5rem 2rem;
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    border-bottom: 1px solid rgba(255, 255, 255, 0.2);
                    position: sticky;
                    top: 0;
                    z-index: 100;
                    backdrop-filter: blur(10px);
                }
                
                /* GLASS EFFECT UNTUK ELEMEN DI HEADER */
                .chat-matkul-code,
                .chat-dosen-info,
                .chat-status {
                    backdrop-filter: blur(20px) saturate(180%);
                    background: rgba(255, 255, 255, 0.2);
                    border: 1px solid rgba(255, 255, 255, 0.3);
                }
                
                .chat-header-info {
                    flex: 1;
                }
                
                .chat-matkul-title {
                    display: flex;
                    align-items: center;
                    gap: 1rem;
                }
                
                .chat-header-icon {
                    font-size: 2rem;
                    opacity: 0.9;
                    text-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
                }
                
                .chat-header h4 {
                    margin: 0;
                    font-weight: 600;
                    font-size: 1.5rem;
                    letter-spacing: -0.5px;
                    text-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
                }
                
                .chat-matkul-subtitle {
                    display: flex;
                    flex-wrap: wrap;
                    gap: 1rem;
                    align-items: center;
                    margin-top: 0.5rem;
                    font-size: 0.9rem;
                    opacity: 0.95;
                }
                
                .chat-matkul-code {
                    padding: 0.25rem 0.75rem;
                    border-radius: 20px;
                    font-weight: 500;
                    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
                }
                
                .chat-matkul-name {
                    font-weight: 500;
                    color: rgba(255, 255, 255, 0.95);
                    text-shadow: 0 1px 2px rgba(0, 0, 0, 0.2);
                }
                
                .chat-dosen-info {
                    display: flex;
                    align-items: center;
                    gap: 0.5rem;
                    padding: 0.25rem 0.75rem;
                    border-radius: 20px;
                    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
                }
                
                .chat-dosen-info i {
                    font-size: 0.8rem;
                }
                
                .chat-status {
                    display: flex;
                    align-items: center;
                    gap: 0.5rem;
                    padding: 0.5rem 1rem;
                    border-radius: 20px;
                    font-weight: 500;
                    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
                }
                
                .status-dot {
                    width: 10px;
                    height: 10px;
                    border-radius: 50%;
                    animation: pulse 2s infinite;
                }
                
                .status-dot.online {
                    background: #28a745;
                    box-shadow: 0 0 15px rgba(40, 167, 69, 0.7);
                }
                
                .status-dot.offline {
                    background: #6c757d;
                    box-shadow: 0 0 10px rgba(108, 117, 125, 0.5);
                }
                
                /* MESSAGES AREA - SANGAT TRANSPARAN */
                .chat-messages-wrapper {
                    flex: 1;
                    overflow-y: auto;
                    padding: 2rem;
                    background: rgba(248, 249, 252, 0.7); /* Sangat transparan */
                    position: relative;
                }
                
                /* POLA TITIK LEBIH BANYAK DI BACKGROUND CHAT */
                .chat-messages-wrapper::before {
                    content: "";
                    position: absolute;
                    top: 0;
                    left: 0;
                    right: 0;
                    bottom: 0;
                    background-image: 
                        radial-gradient(circle at 10px 10px, rgba(123, 44, 191, 0.1) 2px, transparent 2px),
                        radial-gradient(circle at 25px 25px, rgba(123, 44, 191, 0.08) 1.5px, transparent 1.5px),
                        radial-gradient(circle at 40px 40px, rgba(123, 44, 191, 0.06) 1px, transparent 1px),
                        radial-gradient(circle at 55px 55px, rgba(123, 44, 191, 0.04) 0.8px, transparent 0.8px);
                    background-size: 30px 30px, 45px 45px, 60px 60px, 75px 75px;
                    background-position: 0 0, 5px 5px, 10px 10px, 15px 15px;
                    opacity: 0.4; /* Lebih terlihat */
                    pointer-events: none;
                    z-index: 0;
                }
                
                .chat-messages {
                    display: flex;
                    flex-direction: column;
                    gap: 0.5rem;
                    position: relative;
                    z-index: 1;
                }
                
                /* MESSAGE ITEM DENGAN TRANSPARANSI */
                .chat-message-item {
                    display: flex;
                    align-items: flex-end;
                    gap: 0.75rem;
                    animation: fadeIn 0.3s ease;
                }
                
                .chat-message-item.outgoing {
                    flex-direction: row-reverse;
                }
                
                .chat-message-avatar {
                    flex-shrink: 0;
                }
                
                .avatar-img {
                    width: 40px;
                    height: 40px;
                    border-radius: 50%;
                    object-fit: cover;
                    border: 3px solid rgba(255, 255, 255, 0.8);
                    box-shadow: 
                        0 4px 12px rgba(0, 0, 0, 0.15),
                        inset 0 1px 0 rgba(255, 255, 255, 0.5);
                    transition: all 0.3s ease;
                    background: rgba(255, 255, 255, 0.9);
                }
                
                .avatar-img:hover {
                    transform: scale(1.05);
                    border-color: rgba(123, 44, 191, 0.3);
                    box-shadow: 
                        0 6px 20px rgba(123, 44, 191, 0.3),
                        inset 0 1px 0 rgba(255, 255, 255, 0.7);
                }
                
                .chat-message-content {
                    max-width: 70%;
                }
                
                .chat-message-sender {
                    font-size: 0.85rem;
                    font-weight: 600;
                    color: #495057;
                    margin-bottom: 0.25rem;
                    margin-left: 0.5rem;
                    text-shadow: 0 1px 0 rgba(255, 255, 255, 0.5);
                }
                
                /* MESSAGE BUBBLE DENGAN GLASS EFFECT */
                .chat-message-bubble {
                    padding: 0.875rem 1rem;
                    border-radius: 18px;
                    position: relative;
                    box-shadow: 
                        0 4px 15px rgba(0, 0, 0, 0.1),
                        inset 0 1px 0 rgba(255, 255, 255, 0.3);
                    backdrop-filter: blur(20px);
                    transition: all 0.3s ease;
                    border: 1px solid rgba(255, 255, 255, 0.3);
                }
                
                .chat-message-bubble:hover {
                    box-shadow: 
                        0 6px 20px rgba(0, 0, 0, 0.15),
                        inset 0 1px 0 rgba(255, 255, 255, 0.4);
                }
                
                .incoming .chat-message-bubble {
                    background: rgba(255, 255, 255, 0.85);
                    border: 1px solid rgba(123, 44, 191, 0.15);
                    border-bottom-left-radius: 4px;
                }
                
                .outgoing .chat-message-bubble {
                    background: linear-gradient(135deg, 
                        rgba(123, 44, 191, 0.9) 0%, 
                        rgba(90, 24, 154, 0.9) 100%);
                    color: white;
                    border-bottom-right-radius: 4px;
                    border: 1px solid rgba(255, 255, 255, 0.2);
                }
                
                .chat-message-text {
                    margin-bottom: 0.5rem;
                    line-height: 1.5;
                    word-wrap: break-word;
                }
                
                .chat-message-time {
                    font-size: 0.75rem;
                    opacity: 0.8;
                    text-align: right;
                    text-shadow: 0 1px 0 rgba(0, 0, 0, 0.1);
                }
                
                .outgoing .chat-message-time {
                    color: rgba(255, 255, 255, 0.9);
                }
                
                /* TYPING INDICATOR DENGAN GLASS EFFECT */
                .typing-indicator {
                    display: flex;
                    align-items: center;
                    gap: 0.75rem;
                    background: rgba(255, 255, 255, 0.9);
                    backdrop-filter: blur(20px);
                    padding: 0.75rem 1.25rem;
                    border-radius: 25px;
                    box-shadow: 
                        0 4px 15px rgba(0, 0, 0, 0.08),
                        inset 0 1px 0 rgba(255, 255, 255, 0.3);
                    margin-top: 1rem;
                    animation: slideUp 0.3s ease;
                    width: fit-content;
                    border: 1px solid rgba(123, 44, 191, 0.15);
                }
                
                .typing-dots {
                    display: flex;
                    gap: 4px;
                }
                
                .typing-dots span {
                    width: 8px;
                    height: 8px;
                    border-radius: 50%;
                    background: #7b2cbf;
                    animation: typing 1.4s infinite;
                    box-shadow: 0 2px 4px rgba(123, 44, 191, 0.3);
                }
                
                .typing-dots span:nth-child(2) {
                    animation-delay: 0.2s;
                }
                
                .typing-dots span:nth-child(3) {
                    animation-delay: 0.4s;
                }
                
                .typing-text {
                    font-size: 0.85rem;
                    color: #495057;
                    font-weight: 500;
                }
                
                /* LOADING & EMPTY STATES */
                .chat-loading,
                .chat-empty-state {
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    justify-content: center;
                    height: 100%;
                    position: relative;
                    z-index: 2;
                    background: rgba(255, 255, 255, 0.7);
                    backdrop-filter: blur(10px);
                    border-radius: 20px;
                    margin: -1rem;
                }
                
                .chat-loading .spinner-border {
                    width: 3rem;
                    height: 3rem;
                    margin-bottom: 1rem;
                    color: #7b2cbf !important;
                    border-width: 0.25em;
                }
                
                .chat-empty-icon {
                    font-size: 4rem;
                    color: rgba(123, 44, 191, 0.3);
                    margin-bottom: 1.5rem;
                    text-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
                }
                
                .chat-empty-state h5 {
                    color: #495057;
                    margin-bottom: 0.5rem;
                    font-weight: 600;
                }
                
                .chat-empty-state p {
                    max-width: 300px;
                    opacity: 0.7;
                    color: #6c757d;
                }
                
                /* INPUT AREA DENGAN TRANSPARANSI TINGGI */
                .chat-input-area {
                    padding: 1.5rem 2rem;
                    background: rgba(255, 255, 255, 0.85);
                    backdrop-filter: blur(20px);
                    border-top: 1px solid rgba(123, 44, 191, 0.15);
                    position: sticky;
                    bottom: 0;
                    z-index: 100;
                    box-shadow: 0 -2px 20px rgba(0, 0, 0, 0.05);
                }
                
                .chat-input-wrapper {
                    display: flex;
                    align-items: center;
                    gap: 0.75rem;
                    background: rgba(248, 249, 250, 0.8);
                    border-radius: 30px;
                    padding: 0.5rem 1rem;
                    position: relative;
                    border: 1px solid rgba(123, 44, 191, 0.2);
                    transition: all 0.3s ease;
                    box-shadow: 
                        inset 0 2px 4px rgba(0, 0, 0, 0.05),
                        0 2px 8px rgba(0, 0, 0, 0.05);
                }
                
                .chat-input-wrapper:focus-within {
                    background: rgba(255, 255, 255, 0.95);
                    box-shadow: 
                        inset 0 2px 8px rgba(123, 44, 191, 0.1),
                        0 4px 20px rgba(123, 44, 191, 0.2);
                    border-color: rgba(123, 44, 191, 0.4);
                }
                
                .chat-emoji-btn {
                    background: rgba(255, 255, 255, 0.8);
                    border: 1px solid rgba(123, 44, 191, 0.1);
                    color: #7b2cbf;
                    font-size: 1.25rem;
                    cursor: pointer;
                    padding: 0.5rem;
                    transition: all 0.3s ease;
                    border-radius: 50%;
                    width: 40px;
                    height: 40px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    box-shadow: 0 2px 6px rgba(0, 0, 0, 0.05);
                }
                
                .chat-emoji-btn:hover {
                    color: white;
                    background: linear-gradient(135deg, #7b2cbf 0%, #5a189a 100%);
                    border-color: transparent;
                    transform: scale(1.05);
                    box-shadow: 0 4px 12px rgba(123, 44, 191, 0.3);
                }
                
                .emoji-picker-container {
                    position: absolute;
                    bottom: 70px;
                    left: 0;
                    z-index: 1000;
                    box-shadow: 
                        0 10px 40px rgba(0, 0, 0, 0.15),
                        inset 0 1px 0 rgba(255, 255, 255, 0.2);
                    border-radius: 12px;
                    overflow: hidden;
                    border: 1px solid rgba(123, 44, 191, 0.2);
                    background: rgba(255, 255, 255, 0.95);
                    backdrop-filter: blur(20px);
                }
                
                .chat-text-input {
                    flex: 1;
                    border: none;
                    background: transparent;
                    padding: 0.75rem 0;
                    font-size: 1rem;
                    outline: none;
                    color: #212529;
                }
                
                .chat-text-input::placeholder {
                    color: rgba(108, 117, 125, 0.6);
                }
                
                .chat-send-btn {
                    background: linear-gradient(135deg, #7b2cbf 0%, #5a189a 100%);
                    color: white;
                    border: none;
                    width: 44px;
                    height: 44px;
                    border-radius: 50%;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    cursor: pointer;
                    transition: all 0.3s ease;
                    box-shadow: 
                        0 4px 15px rgba(123, 44, 191, 0.4),
                        inset 0 1px 0 rgba(255, 255, 255, 0.3);
                    position: relative;
                    overflow: hidden;
                }
                
                .chat-send-btn::before {
                    content: '';
                    position: absolute;
                    top: 0;
                    left: 0;
                    right: 0;
                    bottom: 0;
                    background: linear-gradient(135deg, 
                        rgba(255, 255, 255, 0.2) 0%, 
                        transparent 100%);
                    border-radius: 50%;
                }
                
                .chat-send-btn:hover:not(:disabled) {
                    transform: translateY(-2px) scale(1.05);
                    box-shadow: 
                        0 8px 25px rgba(123, 44, 191, 0.5),
                        inset 0 1px 0 rgba(255, 255, 255, 0.4);
                }
                
                .chat-send-btn:disabled {
                    opacity: 0.5;
                    cursor: not-allowed;
                    transform: none;
                    background: linear-gradient(135deg, #cccccc 0%, #999999 100%);
                    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
                }
                
                /* ANIMATIONS BARU UNTUK TITIK-TITIK */
                @keyframes dotsFloat {
                    0% {
                        background-position: 0 0, 10px 10px, 20px 20px, 30px 30px;
                    }
                    100% {
                        background-position: 50px 50px, 60px 60px, 70px 70px, 80px 80px;
                    }
                }
                
                @keyframes fadeIn {
                    from {
                        opacity: 0;
                        transform: translateY(10px);
                    }
                    to {
                        opacity: 1;
                        transform: translateY(0);
                    }
                }
                
                @keyframes slideUp {
                    from {
                        opacity: 0;
                        transform: translateY(20px);
                    }
                    to {
                        opacity: 1;
                        transform: translateY(0);
                    }
                }
                
                @keyframes typing {
                    0%, 60%, 100% {
                        transform: translateY(0);
                        opacity: 0.4;
                    }
                    30% {
                        transform: translateY(-6px);
                        opacity: 1;
                    }
                }
                
                @keyframes pulse {
                    0%, 100% {
                        opacity: 1;
                        transform: scale(1);
                    }
                    50% {
                        opacity: 0.7;
                        transform: scale(1.1);
                    }
                }
                
                /* RESPONSIVE */
                @media (max-width: 768px) {
                    .chat-section {
                        padding-top: 56px;
                        min-height: calc(100vh - 56px);
                    }
                    
                    .chat-section::before {
                        top: 56px;
                    }
                    
                    .chat-container {
                        height: calc(100vh - 56px);
                        border-radius: 0;
                        margin: 0;
                        max-width: 100%;
                        border: none;
                    }
                    
                    .chat-header {
                        padding: 1rem;
                        position: fixed;
                        top: 56px;
                        left: 0;
                        right: 0;
                        border-radius: 0;
                        backdrop-filter: blur(15px);
                    }
                    
                    .chat-header h4 {
                        font-size: 1.25rem;
                    }
                    
                    .chat-matkul-subtitle {
                        font-size: 0.8rem;
                        gap: 0.5rem;
                    }
                    
                    .chat-messages-wrapper {
                        padding: 1rem;
                        padding-top: 70px;
                    }
                    
                    .chat-input-area {
                        padding: 1rem;
                        position: fixed;
                        bottom: 0;
                        left: 0;
                        right: 0;
                        border-radius: 0;
                        backdrop-filter: blur(20px);
                    }
                    
                    .emoji-picker-container {
                        bottom: 80px;
                        left: 10px;
                        right: 10px;
                        width: calc(100% - 20px);
                    }
                    
                    .emoji-picker-container .EmojiPickerReact {
                        width: 100% !important;
                        max-width: 100% !important;
                    }
                }
            `}</style>
        </section>
    );
}