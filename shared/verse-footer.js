document.write(`
    <div style="margin-top: auto; padding-top: 40px; text-align: center; font-size: 0.9rem; line-height: 1.8;">
        <div style="margin-bottom: 10px;">
            <a href="mailto:${typeof VERSE_CONFIG !== 'undefined' && VERSE_CONFIG.feedbackEmail ? VERSE_CONFIG.feedbackEmail : 'gaunt.apps@gmail.com'}?subject=Feedback on ${typeof VERSE_CONFIG !== 'undefined' && VERSE_CONFIG.name ? VERSE_CONFIG.name : 'Verse Explorer'}" style="color: var(--text-dim); text-decoration: none; margin-right: 15px; transition: color 0.2s;" onmouseover="this.style.color='var(--primary)'" onmouseout="this.style.color='var(--text-dim)'">
                📧 Send Feedback
            </a> 
            <span style="color: var(--border);">|</span>
            <a href="https://antigravity.google/" target="_blank" style="color: var(--text-dim); text-decoration: none; margin-left: 15px; transition: color 0.2s;" onmouseover="this.style.color='var(--primary)'" onmouseout="this.style.color='var(--text-dim)'">
                ✨ Thanks to Antigravity
            </a>
        </div>
        <div style="color: var(--text-dim); font-size: 0.85rem;">
            Jump To: 
            <a href="../Geography/" style="color: var(--primary); text-decoration: none; font-weight: bold; margin-left: 5px;">🌍 GeoVerse</a>
            <span style="color: var(--border); margin: 0 5px;">|</span>
            <a href="../History/" style="color: var(--primary); text-decoration: none; font-weight: bold;">🕰️ Time (History)</a>
            <span style="color: var(--border); margin: 0 5px;">|</span>
            <a href="../Fun/" style="color: var(--primary); text-decoration: none; font-weight: bold;">🥳 Fun</a>
        </div>
    </div>
    <footer style="margin-top: 50px; text-align: center; color: #64748b; font-size: 0.85rem; padding: 20px; border-top: 1px solid rgba(255,255,255,0.1); width: 100%; max-width: 800px; margin-inline: auto;">
        <strong>Disclaimer:</strong> This free educational tool pulls data from live public internet databases, and fact-checks utilize external kid-safe search engines. Please supervise sensibly and enjoy the learning journey.
        <br><br>
        <a href="javascript:void(0)" onclick="if(typeof showAbout === 'function') showAbout();" style="color: var(--primary); text-decoration: underline; font-weight: 500; font-size: 0.95rem; cursor: pointer;">To know more about this game, click here.</a>
    </footer>
`);
