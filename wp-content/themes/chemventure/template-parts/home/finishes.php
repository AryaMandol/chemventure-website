<section class="home-section finishes-section" id="finishes" data-section="finishes" aria-labelledby="finishes-heading">
    <div class="cv-container">
        <div class="finishes-intro" data-reveal>
            <div>
                <p class="home-eyebrow home-eyebrow-dark">Colours &amp; Finishes</p>
                <h2 id="finishes-heading">A finish to suit the application.</h2>
                <p>From smooth and reflective to understated or textured. Discuss the appearance and performance requirements with the Green Paints team.</p>
            </div>
        </div>

        <div class="finish-gallery" aria-label="Five available finish types" data-reveal>
            <div class="finish-sample finish-sample--featured finish-sample--structure">
                <div class="finish-sample__surface" aria-hidden="true"></div>
                <div class="finish-sample__caption"><strong>Structure</strong><span>Textured surface profiles</span></div>
            </div>
            <div class="finish-sample finish-sample--glossy">
                <div class="finish-sample__surface" aria-hidden="true"></div>
                <div class="finish-sample__caption"><strong>Glossy</strong><span>High reflectance</span></div>
            </div>
            <div class="finish-sample finish-sample--satin">
                <div class="finish-sample__surface" aria-hidden="true"></div>
                <div class="finish-sample__caption"><strong>Satin</strong><span>Soft sheen</span></div>
            </div>
            <div class="finish-sample finish-sample--semi">
                <div class="finish-sample__surface" aria-hidden="true"></div>
                <div class="finish-sample__caption"><strong>Semi Gloss</strong><span>Controlled reflectance</span></div>
            </div>
            <div class="finish-sample finish-sample--matt">
                <div class="finish-sample__surface" aria-hidden="true"></div>
                <div class="finish-sample__caption"><strong>Matt</strong><span>Low reflectance</span></div>
            </div>
        </div>

        <div class="finish-bottom" data-reveal>
            <p><strong>Choosing a finish?</strong> Illustrative surfaces, not a colour catalogue. Finish availability varies by coating system; confirm physical samples with our team.</p>
            <div class="finish-bottom__actions">
                <a class="cv-button cv-button--primary" href="#enquiry" data-resource-request="finish selection">Discuss Finish Options</a>
                <?php if ( chemventure_whatsapp_number() ) : ?><a class="cv-button cv-button--whatsapp" href="<?php echo esc_url( chemventure_whatsapp_href( '', 'Hi, I need help selecting a colour or finish for a Green Paints powder coating requirement.' ) ); ?>" target="_blank" rel="noopener" data-cv-event="whatsapp_click" data-cv-location="finishes"><?php chemventure_whatsapp_icon(); ?><span>WhatsApp</span></a><?php endif; ?>
            </div>
        </div>
    </div>
</section>
