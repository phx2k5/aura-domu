// Every rule is scoped to .kit. Colours arrive as custom properties that the kit has checked before.
export const kitCSS = `
.kit{container:kit/inline-size;position:relative;isolation:isolate;box-sizing:border-box;overflow:clip;border-radius:28px;color:var(--k-ink);font-family:var(--k-font);background:var(--k-base);line-height:1.2;letter-spacing:-.02em;-webkit-font-smoothing:antialiased;text-align:start;--pad:14px;--muted:color-mix(in srgb,var(--k-ink) 68%,var(--k-base))}
.kit *{box-sizing:border-box;min-width:0}
.kit[data-pattern=dusk]{background:radial-gradient(ellipse at 68% 0%,color-mix(in srgb,var(--k-base) 72%,#4a6a9c),transparent 58%),var(--k-base)}
.kit[data-pattern=aurora]{--muted:color-mix(in srgb,var(--k-ink) 90%,transparent);background:radial-gradient(ellipse at 108% 2%,var(--k-tone5,var(--k-base)) 0%,var(--k-tone4,var(--k-base)) 23%,transparent 55%),radial-gradient(ellipse at 67% 20%,var(--k-tone3,var(--k-base)) 0%,transparent 58%),radial-gradient(ellipse at 25% 110%,var(--k-tone6,var(--k-base)) 0%,color-mix(in srgb,var(--k-tone6,var(--k-base)) 30%,var(--k-tone2,var(--k-base))) 33%,transparent 68%),linear-gradient(130deg,var(--k-tone0,var(--k-base)),var(--k-tone1,var(--k-base)) 43%,var(--k-tone2,var(--k-base)))}
.kit-in{padding:22px 4% 24px}
.kit-body{display:grid;gap:22px}
.kit .kit-grid{display:grid;gap:var(--k-gap);grid-template-columns:repeat(2,minmax(0,1fr));grid-auto-flow:dense}
.kit :is(.kit-group,.block){margin:0;padding:0}
.kit :is(.kit-sep,.own-sep-head h2){display:block;margin:0;font:600 20px/1.2 var(--k-title);letter-spacing:-.035em;color:var(--k-ink);text-transform:none}
.kit .kit-group>.kit-sep,.kit .kit-scenes>.kit-sep,.kit .own-sep-head{margin:0 0 12px}

/* heads */
.kit .kit-head{display:flex;justify-content:space-between;align-items:center;gap:12px 20px;margin:0 0 22px;color:var(--k-ink)}
.kit .kit-title{margin:0;font:700 26px/1.15 var(--k-title);letter-spacing:-.055em;color:inherit;overflow-wrap:anywhere}
.kit .kit-date{display:block;margin-top:7px;font-size:14px;color:var(--muted);letter-spacing:0}
.kit .kit-head time{flex:none;font:300 37px/1 var(--k-title);letter-spacing:-.06em;font-variant-numeric:tabular-nums}
.kit [data-head=clock] .kit-title{display:none}
.kit [data-head=clock]{flex-direction:column-reverse;align-items:flex-start;justify-content:flex-end;gap:6px}
.kit [data-head=clock] time{font-weight:350;font-size:43px}

/* tiles: the resets undo what the dashboard gives its own tiles and buttons */
.kit .kt{container:tile/inline-size;position:relative;isolation:isolate;display:flex;flex-direction:column;align-items:stretch;justify-content:space-between;gap:10px;flex-wrap:nowrap;min-height:0;margin:0;padding:var(--pad);overflow:hidden;color:var(--text);background:linear-gradient(115deg,#ffffff08,transparent),var(--ground);border:0;border-radius:var(--k-radius);box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--text) 5%,transparent);font-family:inherit;letter-spacing:inherit;text-align:start;transition:none}
.kit .kt .entity-main{all:unset;position:static;box-sizing:border-box;flex:1 1 auto;display:flex;flex-direction:column;gap:10px;width:100%;min-height:44px;cursor:pointer;color:inherit;font:inherit;letter-spacing:inherit;-webkit-tap-highlight-color:transparent}
.kit .kt .entity-main::after{content:'';position:absolute;inset:0;border-radius:var(--k-radius)}
.kit .kt .entity-main:focus-visible{outline:none}
.kit .kt .entity-main:focus-visible::after{outline:3px solid var(--text);outline-offset:-4px}
.kit .kt.kt :is(button,input){position:relative;z-index:1}
.kit .kt.kt .entity-main{position:static;z-index:auto}
.kit :is(.kt,.kit-scenes) :is(button,input):not(.entity-main):focus-visible{outline:3px solid currentColor;outline-offset:1px}
.kit .kt .entity-name{display:block;font:inherit;font-size:14px;font-weight:700;line-height:1.2;letter-spacing:-.025em;color:inherit;white-space:normal;overflow-wrap:anywhere;hyphens:auto}
.kit .p-head{display:flex;align-items:center;gap:8px}
.kit .p-badge{display:grid;place-items:center;flex:none;width:36px;height:36px;border-radius:12px;color:var(--tone);background:color-mix(in srgb,var(--tone) 13%,transparent)}
.kit .p-badge svg{width:21px;height:21px;stroke-width:1.7}
.kit .p-text{display:flex;flex-direction:column;gap:3px}
.kit .p-number{display:block;font-size:25px;font-weight:500;line-height:1.1;letter-spacing:-.05em;font-variant-numeric:tabular-nums;white-space:nowrap}
.kit .p-number small{margin-inline-start:4px;font-size:.63em;font-weight:400;letter-spacing:-.03em}
.kit .p-word{font-size:17px;letter-spacing:-.02em;white-space:normal;overflow-wrap:anywhere}
.kit .p-note{font-size:13px;font-weight:500;letter-spacing:0;color:color-mix(in srgb,var(--text) 68%,var(--ground))}
.kit .p-pic{position:absolute;inset:0;z-index:-1;overflow:hidden;border-radius:inherit;pointer-events:none}
.kit .kt[data-off=true] :is(.p-pic,.p-badge){opacity:.5}
.kit .kt[data-warn=true] .entity-name::after{content:'!';display:inline-grid;place-items:center;width:18px;height:18px;margin-inline-start:6px;border-radius:50%;background:var(--text);color:var(--ground);font:700 13px/1 system-ui,sans-serif}
.kit .kt :is(.toggle,.round){all:unset;box-sizing:border-box;flex:none;display:grid;place-items:center;width:44px;height:44px;border-radius:50%;background:color-mix(in srgb,var(--text) 6%,transparent);color:var(--text);font:600 15px/1 system-ui,sans-serif;cursor:pointer;-webkit-tap-highlight-color:transparent}
.kit .kt :is(.toggle,.round) svg{width:21px;height:21px;color:inherit}
.kit .kt .entity-extra{display:flex;align-items:center;gap:4px;margin:0;padding:0;flex:none}
.kit .kt .tile-chips{position:relative;z-index:1;margin-top:6px}
.kit .kt .light-levels{position:relative;z-index:1;margin:0}
.kit .kt :disabled{opacity:.42;cursor:default}

/* sliders */
.kit .kt :is(.dim,.cover-pos,.vol){-webkit-appearance:none;appearance:none;display:block;flex:none;width:100%;min-width:0;height:44px;margin:0;padding:0;border:0;background:none;box-shadow:none;cursor:pointer;touch-action:pan-y;--thick:10px;--fill:linear-gradient(to right,var(--tone) calc(var(--now,var(--lv))*1%),color-mix(in srgb,var(--text) 15%,transparent) calc(var(--now,var(--lv))*1%))}
.kit[dir=rtl] .kt :is(.dim,.cover-pos,.vol){--fill:linear-gradient(to left,var(--tone) calc(var(--now,var(--lv))*1%),color-mix(in srgb,var(--text) 15%,transparent) calc(var(--now,var(--lv))*1%))}
.kit .kt :is(.dim,.cover-pos,.vol)::-webkit-slider-runnable-track{height:var(--thick);border:0;border-radius:16px;background:var(--fill);box-shadow:none}
.kit .kt :is(.dim,.cover-pos,.vol)::-moz-range-track{height:var(--thick);border:0;border-radius:16px;background:var(--fill);box-shadow:none}
.kit .kt :is(.dim,.cover-pos,.vol)::-moz-range-progress{background:none}
.kit .kt :is(.dim,.cover-pos,.vol)::-webkit-slider-thumb{-webkit-appearance:none;appearance:none;width:18px;height:18px;margin-top:calc(var(--thick)/2 - 9px);border:0;border-radius:50%;background:var(--knob,#fff);box-shadow:0 1px 5px #10122066}
.kit .kt :is(.dim,.cover-pos,.vol)::-moz-range-thumb{width:18px;height:18px;border:0;border-radius:50%;background:var(--knob,#fff);box-shadow:0 1px 5px #10122066}
.kit .kt .p-track{display:block;height:10px;margin:17px 0;border-radius:16px;background:color-mix(in srgb,var(--text) 12%,transparent)}
.kit .kt .cover-pos{--thick:7px;flex:1 1 60px;width:auto}
.kit .kt .vol{--thick:5px;flex:1}

/* light */
.kit [data-pic=light]{min-height:190px;padding-bottom:4px;gap:0}
.kit [data-pic=light] .p-pic::before{content:'';position:absolute;inset:0;background:radial-gradient(ellipse at 81% 17%,#f8a6424d,transparent 61%)}
.kit [data-pic=light] .p-halo,.kit [data-pic=light] .p-pic::before{opacity:calc(.38 + var(--lv)*.006)}
.kit [data-pic=light]:not([data-on=true]) .p-halo,.kit [data-pic=light]:not([data-on=true]) .p-pic::before{opacity:0}
.kit .p-lamp{position:absolute;inset-block-start:0;inset-inline-end:0;width:48%;height:62%}
.kit [data-pic=light] .entity-main{justify-content:flex-end;padding-top:62px}
.kit [data-pic=light].kt .toggle{position:absolute;inset-block-start:var(--pad);inset-inline-start:var(--pad)}
.kit [data-pic=light] .toggle[aria-pressed=true]{background:var(--tone);color:#322312}

.kit[data-form=panel] [data-pic=light] .entity-name{max-width:58%}

/* window with a blind */
.kit [data-pic=shade] .entity-main{justify-content:space-between}
.kit [data-pic=shade]{min-height:222px}
.kit [data-pic=shade] .p-text{margin-block:auto;max-width:58%}
.kit .p-window{position:absolute;inset-block:32%;inset-block-end:33%;inset-inline-end:calc(var(--pad) + 5px);width:27%;border-radius:7px;background:#262a41;box-shadow:0 0 0 5px #30394c,0 0 0 6px #ffffff1a;overflow:hidden}
.kit .p-window img{display:block;width:100%;height:100%;object-fit:fill}
.kit .p-slats{position:absolute;inset:0 0 auto;height:calc(100% - var(--lv)*1%);background:repeating-linear-gradient(#a6b2c7,#7a879f 5px,#3c4861 6px,#34425b 7px);border-bottom:5px solid #b2bfd2;box-shadow:0 5px 10px #04081460}
.kit .p-meter{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:0 8px}
.kit [data-pic=shade] .entity-extra .round{width:36px;background:none}

/* thermostat */
.kit [data-pic=climate]{min-height:222px}
.kit .p-dial{position:relative;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;align-self:center;width:min(100%,196px);aspect-ratio:220/150;padding-bottom:7%;text-align:center}
.kit .p-dial .p-pic{border-radius:0;overflow:visible}
.kit .p-dial svg{width:100%;height:100%;overflow:visible}
.kit .p-gauge{display:flex;align-items:center;justify-content:space-between;gap:4px}
.kit .p-gauge .entity-extra{display:contents}
.kit .p-gauge .round{font-size:22px;font-weight:300}
.kit .p-gauge .entity-extra>:last-child:not(:first-child){order:2}
.kit .p-status span{white-space:nowrap}
.kit .p-status{order:1;flex:1;display:flex;flex-wrap:wrap;justify-content:center;gap:0 8px;text-align:center;color:var(--tone);font-size:13px;font-weight:650;letter-spacing:0}

/* player */
.kit [data-pic=media]{grid-column:span 2;min-height:216px;color:#fff;--text:#fff;--tone:#fff;background:#20192e}
.kit [data-pic=media]>.p-pic img{width:100%;height:100%;object-fit:cover}
.kit [data-pic=media]>.p-pic::after{content:'';position:absolute;inset:0;background:linear-gradient(90deg,#181629e8,transparent 90%),linear-gradient(transparent 35%,#110f22d9)}
.kit [data-pic=media] .entity-main{justify-content:space-between}
.kit [data-pic=media] .p-badge{background:#ffffff24}
.kit [data-pic=media] .entity-name{padding-inline-end:40px}
.kit .p-now{display:flex;align-items:center;gap:20px;margin-block:auto}
.kit .p-song{font-size:23px;font-weight:700;line-height:1.15;letter-spacing:-.04em;overflow-wrap:anywhere;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;padding-bottom:.12em}
.kit [data-pic=media] .p-note{color:#e4e0ed;font-size:14px}
.kit .p-play{display:flex;align-items:center;justify-content:space-between;gap:10px}
.kit .p-transport,.kit .p-volume{display:flex;align-items:center;gap:4px}
.kit .p-volume{width:44%;gap:8px}
.kit .p-volume>svg{flex:none;width:21px;height:21px}
.kit [data-pic=media] .round{background:none}
.kit [data-pic=media] .p-main svg{fill:currentColor}
.kit [data-pic=media] .p-main{width:50px;height:50px;background:#fff;color:#0e1420}
.kit .p-eq{position:absolute;inset-block-start:calc(var(--pad) + 7px);inset-inline-end:var(--pad);display:flex;align-items:center;gap:3px;height:22px}
.kit .p-eq i{width:3px;height:4px;border-radius:6px;background:#fff}
.kit .p-eq[data-play=true] i{height:19px;animation:kit-beat .74s infinite alternate ease-in-out}
.kit .p-eq i:nth-child(2){animation-delay:-.4s!important}.kit .p-eq i:nth-child(3){animation-delay:-.7s!important}.kit .p-eq i:nth-child(4){animation-delay:-.2s!important}
@keyframes kit-beat{from{transform:scaleY(.2)}to{transform:scaleY(1)}}
@media(prefers-reduced-motion:reduce){.kit .p-eq[data-play=true] i{animation:none;height:11px}}

/* curves */
.kit [data-pic=curve]{grid-column:span 2;--tone:var(--k-tone0)}
.kit [data-pic=curve] .entity-main{justify-content:space-between}
.kit .p-top{display:flex;align-items:center;justify-content:space-between;gap:12px;min-height:44px}
.kit .p-hours{all:unset;flex:none;display:flex;align-items:center;gap:6px;min-height:44px;padding-inline:8px;font-size:13px;font-weight:600;cursor:pointer;color:color-mix(in srgb,var(--text) 80%,var(--ground))}
.kit .p-hours svg{width:16px;height:16px}
.kit .p-stats{display:flex;gap:12%}
.kit .kt .p-stats .entity-main{position:relative;flex:0 1 auto;width:auto;gap:4px}
.kit .p-label{display:flex;align-items:center;gap:6px;font-size:13px;font-weight:600;color:color-mix(in srgb,var(--text) 68%,var(--ground))}
.kit .p-short{display:none;hyphens:auto;overflow-wrap:anywhere}
.kit-aside .p-text{margin-top:auto}
.kit-aside .kit-grid:not(:has(>:nth-child(3))) .p-short{display:block}
.kit .kit-aside .kit-grid:not(:has(>:nth-child(3))) .kt .entity-name{display:none}
.kit .p-label svg{flex:none;width:17px;height:17px;color:var(--tone)}
.kit .p-stats .p-number,.kit [data-pic=curve] .p-number{font-size:clamp(31px,9cqi,40px)}
.kit .p-graph{display:block;margin:0 calc(-1*var(--pad)) -6px}
.kit .p-graph svg{display:block;width:100%;height:clamp(66px,9cqh,96px);height:78px;overflow:visible}
.kit .p-line{fill:none;stroke:currentColor;stroke-width:2.3;vector-effect:non-scaling-stroke}
.kit .p-times{display:flex;justify-content:space-between;padding:4px var(--pad) 0;font-size:10px;letter-spacing:0;color:color-mix(in srgb,var(--text) 68%,var(--ground))}
.kit .p-times i{font-style:normal}

/* everything else is one line */
.kit [data-pic=unit]{grid-column:1/-1;flex-direction:row;flex-wrap:wrap;align-items:center;gap:12px;min-height:72px}
.kit [data-pic=unit] .entity-main{flex:1 1 120px;width:auto;flex-direction:row;align-items:center;gap:12px}
.kit [data-pic=unit] .p-badge{width:42px;height:42px;border-radius:15px}
.kit [data-pic=unit] .p-text{flex:1}
.kit [data-pic=unit] .p-note{font-size:14px}
.kit .p-side{display:flex;align-items:center;gap:4px;margin-inline-start:auto}
.kit [data-pic=unit] .toggle[aria-pressed=true]{color:var(--tone)}

/* scenes */
.kit .kit-scenes>div{display:flex;flex-wrap:wrap;gap:8px}
.kit .kit-scenes>div:has(>:nth-child(4)) .preset{flex-basis:40%}
.kit .kit-scenes .preset{all:unset;box-sizing:border-box;flex:1 1 90px;display:flex;align-items:center;justify-content:center;gap:6px;min-height:46px;padding:0 10px;border-radius:20px;background:color-mix(in srgb,var(--k-ink) 9%,transparent);font-size:14px;font-weight:550;cursor:pointer;-webkit-tap-highlight-color:transparent}
.kit .kit-scenes .preset svg{flex:none;width:21px;height:21px;color:inherit}
.kit .kit-scenes .preset[aria-pressed=true]{background:var(--k-ink);color:var(--k-base)}

/* glass: the ground shines through, a burning light is white */
.kit[data-form=glass] .kt:not([data-solid],[data-bright]){--ground:var(--k-box);background:color-mix(in srgb,var(--k-box) 42%,transparent);box-shadow:inset 0 1px 0 #ffffff25}
.kit[data-form=glass] .kt:not([data-solid],[data-bright]) :is(.p-note,.p-label,.p-times){color:var(--text)}
.kit[data-form=glass] .p-badge{border-radius:50%;background:#00000028;color:var(--text)}
.kit[data-form=glass] [data-pic=light]{min-height:168px}
.kit[data-form=glass] [data-pic=light] .entity-main{justify-content:flex-start;padding-top:0}
.kit[data-form=glass] [data-pic=light].kt .toggle{inset-inline:auto var(--pad);width:44px;background:none;color:inherit}
.kit[data-form=glass] [data-pic=light] .toggle svg{display:none}
.kit[data-form=glass] [data-pic=light] .toggle::before{content:'';width:40px;height:24px;border-radius:24px;background:radial-gradient(circle at 12px 12px,#fff 8.5px,transparent 9.5px),#251c4166}
.kit[data-form=glass] [data-pic=light] .toggle[aria-pressed=true]::before{background:radial-gradient(circle at 28px 12px,#fff 8.5px,transparent 9.5px),var(--k-accent)}
.kit[data-form=glass] [data-bright]{--ground:#fff!important;--text:#301e3f!important;--tone:#eb8731!important;--knob:#de7520;background:#fff;box-shadow:none}
.kit[data-form=glass] [data-bright] .p-badge{background:#ffedd6;color:#b95a12}
.kit[data-form=glass] :is([data-pic=light],[data-pic=shade]) .p-number{font-size:18px;font-weight:550;letter-spacing:0}
.kit[data-form=glass] [data-pic=shade]{grid-column:span 2;min-height:0}
.kit[data-form=glass] [data-pic=shade] .p-text{max-width:none;margin:0}
.kit[data-form=glass] :is(.dim,.p-track){--thick:7px}
.kit[data-form=glass] .p-track{height:7px;margin-block:18px 19px}
.kit[data-form=glass] [data-pic=climate]{grid-column:span 2;min-height:0}
.kit[data-form=glass] .p-dial{aspect-ratio:auto;padding:0;margin-block:auto}
.kit[data-form=glass] .p-dial .p-number{font-size:44px;font-weight:450}
.kit[data-form=glass] .p-status{color:color-mix(in srgb,var(--k-accent) 45%,#fff)}
.kit[data-form=glass] [data-pic=media]:not([data-solid]){background:linear-gradient(112deg,#271934cc,#29163b88)}
.kit .p-sleeve{position:relative;flex:none;width:72px;height:72px;margin-inline-end:20px}
.kit .p-sleeve::before{content:'';position:absolute;inset:2px -24px 2px 28px;border-radius:50%;background:repeating-radial-gradient(circle,#171323,#171323 2px,#352e3c 3px)}
.kit .p-sleeve img{position:relative;display:block;width:100%;height:100%;border-radius:7px;object-fit:cover;object-position:72% 50%}
.kit[data-form=glass] [data-pic=curve]{grid-column:auto}
.kit[data-form=glass] [data-pic=curve] .p-number{font-size:30px;font-weight:450}
.kit[data-form=glass] .p-graph{margin:0}
.kit[data-form=glass] .p-graph svg{height:34px}
.kit[data-form=glass] .p-line{stroke-width:1.6}
.kit[data-form=glass] .p-graph circle{display:none}
.kit[data-form=glass] [data-pic=unit]:not([data-solid]):has(.toggle[aria-pressed=true]) .p-badge{background:#ffdfb4;color:#8a3f0a}

/* the bar beside the page; above it on small screens */
.kit-aside{padding:22px 4% 16px;background:#21143b42}
.kit-aside .kit-grid{gap:0 14px}
.kit-aside .kt[data-pic=curve]:not([data-solid]){padding:0;background:none;box-shadow:none;border-radius:8px}
.kit-aside .kit-scenes{margin-top:14px}
.kit-aside .kit-scenes .kit-sep{display:none}
@container kit (max-width:619px){.kit-aside{display:grid;grid-template-columns:auto minmax(0,1fr);gap:0 16px;align-items:start}.kit .kit-aside .kit-head{margin:0}.kit-aside .kit-scenes{grid-column:1/-1}.kit-aside .kit-scenes .preset{font-size:13px;padding:0 6px}
.kit[data-form=glass] .kit-aside [data-pic=curve] .p-number{font-size:22px}.kit-aside .p-label{font-size:12px}.kit-aside .p-label svg,.kit-aside .p-graph{display:none}
.kit-aside:has(.own-editing){display:block}}
@container tile (max-width:175px){.kit .p-status{font-size:11px;gap:0 6px}.kit .p-head .p-badge{width:26px;height:26px;background:none}.kit .p-meter .entity-extra{width:100%;justify-content:space-between}.kit .p-window{inset-block:27% 44%}.kit [data-pic=shade]{min-height:232px}.kit .p-number{font-size:22px}}

/* sizes chosen in the Designer or while editing */
.kit .kit-grid>[data-span='2'],.kit .kit-grid>:has(>[data-span='2']),.kit .kit-grid>[data-span='3'],.kit .kit-grid>:has(>[data-span='3']){grid-column:span 2}
.kit .kit-grid>:is([data-rows='2'],:has(>[data-rows='2'])){grid-row:span 2}
.kit .kit-grid>:is(.tile-edit-item,.design-tile):has(>:is([data-pic=media],[data-pic=curve],[data-pic=unit])){grid-column:span 2}
.kit[data-form=glass] .kit-grid>:is(.tile-edit-item,.design-tile):has(>:is([data-pic=shade],[data-pic=climate])){grid-column:span 2}
.kit .kit-grid>.tile-edit-item>.kt{flex:1;width:100%}
.kit .kit-grid>:is(.media-card,.cam-box,.tile){grid-column:1/-1;color:var(--ink);font-family:'Inter Tight',sans-serif;line-height:1.45}

@container kit (min-width:620px){
.kit .kit-scenes>div:has(>:nth-child(4)) .preset{flex-basis:90px}
.kit-in{padding:30px 3% 32px}
.kit .kit-head{margin-bottom:28px}
.kit .kit-title{font-size:clamp(30px,3.6cqi,46px)}
.kit .kit-head time{font-size:clamp(46px,5.4cqi,74px)}
.kit .kit-date{font-size:16px}
.kit .kt{--pad:16px}
.kit .p-badge{width:42px;height:42px;border-radius:14px}
.kit .kt .entity-name{font-size:16px}
.kit .p-number{font-size:30px}
.kit[data-flow=wide] .kit-grid{grid-template-columns:repeat(12,minmax(0,1fr))}
.kit[data-flow=wide] .kit-grid>*,.kit[data-flow=wide] .kit-grid>:where(.tile-edit-item,.design-tile):has(>.kt),.kit[data-flow=wide] .kit-grid>[data-pic]{grid-column:span 4}
.kit[data-flow=wide] .kit-grid>[data-pair]{grid-column:span 8}
.kit[data-flow=wide] .kit-grid>:is([data-pic=media],:has(>[data-pic=media])){grid-column:span 12}
.kit[data-flow=wide] .kit-grid>:is([data-span='2'],:has(>[data-span='2'])){grid-column:span 8}
.kit[data-flow=wide] .kit-grid>:is([data-span='3'],:has(>[data-span='3']),.media-card,.cam-box,.tile){grid-column:1/-1}
.kit[data-flow=aside] .kit-body .kit-grid{grid-template-columns:repeat(3,minmax(0,1fr))}
.kit[data-flow=aside] .kit-body .kit-grid>*,.kit[data-flow=aside] .kit-body .kit-grid>:where(.tile-edit-item,.design-tile):has(>.kt),.kit[data-flow=aside] .kit-body .kit-grid>[data-pic]{grid-column:auto}
.kit[data-flow=aside] .kit-body .kit-grid>:is([data-pic=media],:has(>[data-pic=media]),[data-span='2'],:has(>[data-span='2'])){grid-column:span 2}
.kit[data-flow=aside] .kit-body .kit-grid>:is([data-span='3'],:has(>[data-span='3']),.media-card,.cam-box,.tile){grid-column:1/-1}
.kit-aside{display:grid;grid-template-columns:auto minmax(0,1fr);gap:16px 40px;align-items:start;padding:28px 3% 18px}
.kit .kit-aside .kit-head{margin:0}.kit .kit-aside time{font-size:58px}.kit-aside .kit-scenes{grid-column:1/-1;margin:0}
.kit .p-song{font-size:clamp(23px,2.5cqi,32px)}
.kit .p-sleeve{width:100px;height:100px;margin-inline-end:28px}.kit .p-sleeve::before{inset:3px -32px 3px 38px}
.kit .p-lamp{height:82%}
.kit .p-times{font-size:11px}
.kit[data-form=glass] .kit-body :is([data-pic=climate],[data-pic=media]){min-height:236px}
.kit[data-form=glass] [data-pic=light] .p-number{margin-top:2px}
}
@container kit (min-width:1000px){
.kit-in{padding:38px 4.5% 40px}
.kit .kt{--pad:20px}
.kit .kt .entity-name{font-size:17px}
.kit .p-number{font-size:clamp(30px,2.7cqi,40px)}
.kit [data-pic=light]{min-height:226px;padding-bottom:10px}
.kit .p-window{width:32%;inset-block:29% 27%}
.kit[data-flow=wide] .kit-grid>*,.kit[data-flow=wide] .kit-grid>:where(.tile-edit-item,.design-tile):has(>.kt),.kit[data-flow=wide] .kit-grid>[data-pic]{grid-column:span 3}
.kit[data-flow=wide] .kit-grid>:is([data-pic=unit],:has(>[data-pic=unit])){grid-column:span 4}
.kit[data-flow=wide] .kit-grid>:is([data-pair],[data-pic=media],:has(>[data-pic=media]),[data-span='2'],:has(>[data-span='2'])){grid-column:span 6}
.kit[data-flow=wide] .kit-grid>:is([data-span='3'],:has(>[data-span='3']),.media-card,.cam-box,.tile){grid-column:1/-1}
.kit [data-pic=unit]{min-height:104px}
.kit [data-pic=unit] .p-badge{width:50px;height:50px;border-radius:17px}
.kit .p-graph svg{height:92px}
.kit-cols{display:grid;grid-template-columns:clamp(270px,25%,390px) minmax(0,1fr)}
.kit[data-flow=aside] .kit-in{padding:34px clamp(24px,3.8%,70px) 44px}
.kit-aside{display:block;padding:42px clamp(24px,3cqi,54px);border-inline-end:1px solid #ffffff24}
.kit .kit-aside .kit-head{margin-bottom:34px}
.kit .kit-aside time{font-size:clamp(64px,6.1cqi,98px)}.kit .kit-aside .kit-date{font-size:18px}
.kit-aside .kit-grid{gap:22px 10%;padding:28px 0;border-block:1px solid #ffffff33}
.kit-aside .kit-scenes{margin-top:34px}
.kit-aside .kit-scenes .kit-sep{display:block;font-size:22px}
.kit-aside .kit-scenes>div{display:grid;gap:4px}
.kit .kit-aside .preset{justify-content:flex-start;gap:16px;min-height:60px;padding:0;border-radius:30px;background:none;font-size:17px}
.kit .kit-aside .preset svg{width:44px;height:44px;padding:11px;border-radius:50%;background:#ffffff20}
.kit .kit-aside .preset[aria-pressed=true]{background:none;color:inherit}
.kit .kit-aside .preset[aria-pressed=true] svg{background:#fff;color:#482976}
.kit[data-form=glass] .kt .entity-name{font-size:16px}
.kit[data-form=glass] [data-pic=light]{min-height:168px}
.kit[data-form=glass] [data-pic=unit]{min-height:92px;--pad:14px;gap:8px}
.kit[data-form=glass] [data-pic=unit] .p-badge{width:40px;height:40px;border-radius:50%}
.kit[data-form=glass] [data-pic=unit] :is(.toggle,.round){background:none}
.kit[data-form=glass] [data-pic=light] .p-badge{margin-bottom:2px}
.kit :is(.kit-sep,.own-sep-head h2){font-size:22px}
.kit-body{gap:28px}
}
`;
