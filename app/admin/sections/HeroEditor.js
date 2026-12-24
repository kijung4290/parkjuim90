'use client';

import { Film, Image as ImageIcon, Quote, RotateCcw } from 'lucide-react';
import { DEFAULT_FIELD_SCENES, DEFAULT_HERO_SCENES } from '@/lib/defaults';
import { createHeroSlide, HERO_INTERVALS, HERO_TYPE_LABELS, LENGTH_HINTS } from '../constants';
import { countItemProblems } from '../lib/checklist';
import { EditorList } from '../components/EditorList';
import { Field } from '../components/Field';
import { MediaInput } from '../components/MediaInput';
import { SectionShell } from '../components/SectionShell';
import { SlidePreview } from '../components/SlidePreview';

function mergeSceneSlots(saved, defaults) {
    return defaults.map((fallback, idx) => {
        const entry = Array.isArray(saved) ? saved[idx] : null;
        return {
            id: entry?.id || fallback.id,
            url: typeof entry?.url === 'string' ? entry.url : fallback.url,
            caption: typeof entry?.caption === 'string' ? entry.caption : fallback.caption,
            fallbackUrl: fallback.url,
        };
    });
}

function CinemaSceneGroup({
    title,
    description,
    fieldKey,
    scenes,
    defaults,
    upload,
    notify,
    onUpdateList,
}) {
    const updateSlot = (index, patch) => {
        const next = scenes.map((item, idx) =>
            idx === index
                ? { id: item.id, url: patch.url ?? item.url, caption: patch.caption ?? item.caption }
                : { id: item.id, url: item.url, caption: item.caption },
        );
        onUpdateList(fieldKey, next);
    };

    const uploadSlot = async (index, file) => {
        const key = `${fieldKey}-${index}`;
        const url = await upload.uploadOne(key, file, 'hero');
        if (!url) return;
        updateSlot(index, { url });
        notify('ok', '장면 이미지를 올렸습니다. [저장하기]를 눌러야 사이트에 반영됩니다.');
    };

    const resetDefaults = () => {
        onUpdateList(
            fieldKey,
            defaults.map(({ id, url, caption }) => ({ id, url, caption })),
        );
        notify('ok', '기본 한국형 이미지 3장으로 되돌렸습니다. [저장하기]를 눌러 반영해주세요.');
    };

    return (
        <div className="admin-cinema-block">
            <div className="admin-cinema-head">
                <div>
                    <h3>{title}</h3>
                    <p>{description}</p>
                </div>
                <button
                    type="button"
                    className="button button--ghost button--small"
                    onClick={resetDefaults}
                >
                    <RotateCcw size={14} aria-hidden="true" /> 기본 이미지 복원
                </button>
            </div>

            <div className="admin-cinema-list">
                {scenes.map((scene, index) => {
                    const previewUrl = scene.url?.trim() || scene.fallbackUrl;
                    return (
                        <div className="admin-cinema-card" key={scene.id}>
                            <div className="admin-cinema-thumb">
                                <img src={previewUrl} alt={scene.caption || `장면 ${index + 1}`} />
                                <span>장면 0{index + 1}</span>
                            </div>

                            <div className="admin-cinema-fields">
                                <Field label={`장면 0${index + 1} 안내 문구`} hint="(하단 타임라인 캡션)">
                                    <input
                                        value={scene.caption || ''}
                                        onChange={(event) => updateSlot(index, { caption: event.target.value })}
                                        placeholder={defaults[index]?.caption}
                                    />
                                </Field>

                                <MediaInput
                                    kind="image"
                                    label={`장면 0${index + 1} 이미지`}
                                    hint="(비워두면 기본 이미지가 표시됩니다)"
                                    value={scene.url}
                                    busy={upload.busyKey === `${fieldKey}-${index}`}
                                    placeholder={scene.fallbackUrl}
                                    onChange={(url) => updateSlot(index, { url })}
                                    onFile={(file) => uploadSlot(index, file)}
                                />
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}

/** 첫 화면 슬라이드 및 스크롤 시네마 6장면을 편집합니다. */
export function HeroEditor({ section, active, issues, hero, mutations, upload, notify }) {
    const slides = hero.slides || [];
    const { updateHero, heroSlides } = mutations;

    const cinemaScenes = mergeSceneSlots(hero.cinemaScenes, DEFAULT_HERO_SCENES);
    const fieldScenes = mergeSceneSlots(hero.fieldScenes, DEFAULT_FIELD_SCENES);

    const busyFor = (index, field) => upload.busyKey === `hero-${index}-${field}`;

    const pickMedia = async (index, file, field) => {
        const url = await upload.uploadOne(`hero-${index}-${field}`, file, 'hero');
        if (!url) return;
        heroSlides.update(index, { [field]: url });
        notify('ok', `${field === 'poster' ? '표지 사진' : '미디어 파일'}을 올렸습니다. [저장하기]를 눌러야 사이트에 반영됩니다.`);
    };

    return (
        <SectionShell section={section} active={active} issues={issues}>
            <CinemaSceneGroup
                title="1. 첫 화면 스크롤 시네마 장면 (3장 · 16:9 가로 권장)"
                description="첫 화면을 스크롤할 때 영상처럼 순서대로 확대·전환되는 3장면입니다. 사진을 직접 올리거나 주소를 바꿀 수 있습니다."
                fieldKey="cinemaScenes"
                scenes={cinemaScenes}
                defaults={DEFAULT_HERO_SCENES}
                upload={upload}
                notify={notify}
                onUpdateList={updateHero}
            />

            <CinemaSceneGroup
                title="2. 현장 · 변화 확장 포털 장면 (3장 · 4:3 권장)"
                description="페이지 중간 '현장 [포털] 변화' 구간이 스크롤에 따라 와이드로 확장되며 전환되는 3장면입니다."
                fieldKey="fieldScenes"
                scenes={fieldScenes}
                defaults={DEFAULT_FIELD_SCENES}
                upload={upload}
                notify={notify}
                onUpdateList={updateHero}
            />

            <div className="admin-hero-settings">
                <label className="admin-check">
                    <input
                        type="checkbox"
                        checked={Boolean(hero.autoplay)}
                        onChange={(event) => updateHero('autoplay', event.target.checked)}
                    />
                    슬라이드 자동 재생
                </label>
                <Field label="슬라이드 전환 시간">
                    <select
                        value={Number(hero.interval) || 7000}
                        onChange={(event) => updateHero('interval', Number(event.target.value))}
                    >
                        {HERO_INTERVALS.map((option) => (
                            <option value={option.value} key={option.value}>{option.label}</option>
                        ))}
                    </select>
                </Field>
            </div>

            <p className="admin-slide-guide">
                아래 슬라이드는 첫 화면 메인 문구와 두 번째 섹션의 스튜디오 프리뷰 카드에 표시됩니다.
                직접 올린 MP4 동영상 슬라이드를 추가하면 첫 화면 스크롤 시네마에서 영상 프레임 재생에도 활용됩니다.
            </p>

            <EditorList
                sectionId="hero"
                itemLabel="슬라이드"
                items={slides}
                listClassName="admin-slide-list"
                getTitle={(slide) => slide.title || slide.description}
                getSubtitle={(slide) => HERO_TYPE_LABELS[slide.type] || '일반'}
                getProblemCount={(slide) => countItemProblems('hero', slide)}
                emptyText="슬라이드가 없습니다. 아래 버튼에서 영상·이미지·글귀를 추가해주세요."
                addButtons={[
                    { label: '영상 추가', icon: Film, create: () => createHeroSlide('video') },
                    { label: '이미지 추가', icon: ImageIcon, create: () => createHeroSlide('image') },
                    { label: '글귀 추가', icon: Quote, create: () => createHeroSlide('quote') },
                ]}
                onAdd={heroSlides.add}
                onMove={heroSlides.move}
                onMoveTop={heroSlides.moveTop}
                onDuplicate={heroSlides.duplicate}
                onRemove={heroSlides.remove}
                renderItem={(slide, index) => (
                    <div className="admin-slide-editor">
                        <div className="admin-grid">
                            <Field label="슬라이드 종류">
                                <select
                                    value={slide.type || 'quote'}
                                    onChange={(event) => heroSlides.update(index, { type: event.target.value })}
                                >
                                    <option value="video">동영상</option>
                                    <option value="image">이미지</option>
                                    <option value="quote">글귀</option>
                                </select>
                            </Field>
                            <Field label="작은 분류 문구" hint="슬라이드 위쪽에 작게 표시">
                                <input
                                    value={slide.eyebrow || ''}
                                    onChange={(event) => heroSlides.update(index, { eyebrow: event.target.value })}
                                    placeholder="예: LECTURE & COMMUNITY"
                                />
                            </Field>

                            <Field
                                label={slide.type === 'quote' ? '글귀' : '제목'}
                                required={slide.type === 'quote'}
                                limit={LENGTH_HINTS.slideTitle}
                                value={slide.title || ''}
                                wide
                            >
                                <textarea
                                    value={slide.title || ''}
                                    onChange={(event) => heroSlides.update(index, { title: event.target.value })}
                                    placeholder={slide.type === 'quote'
                                        ? '첫 화면에 크게 보여줄 글귀를 입력해주세요.'
                                        : '사진이나 영상을 설명하는 제목'}
                                />
                            </Field>

                            <Field label="설명" limit={LENGTH_HINTS.slideDescription} value={slide.description || ''} wide>
                                <textarea
                                    value={slide.description || ''}
                                    onChange={(event) => heroSlides.update(index, { description: event.target.value })}
                                    placeholder="제목 아래에 표시할 짧은 설명"
                                />
                            </Field>

                            {slide.type === 'image' && (
                                <MediaInput
                                    kind="image"
                                    label="이미지 등록"
                                    hint="(사진 파일을 올리거나 이미지 주소를 붙여넣기)"
                                    value={slide.url}
                                    busy={busyFor(index, 'url')}
                                    placeholder="https://... 또는 /images/lecture.webp"
                                    onChange={(url) => heroSlides.update(index, { url })}
                                    onFile={(file) => pickMedia(index, file, 'url')}
                                />
                            )}

                            {slide.type === 'video' && (
                                <>
                                    <MediaInput
                                        kind="video"
                                        label="동영상 등록"
                                        hint="(동영상 파일을 올리거나 YouTube·Vimeo 링크 붙여넣기)"
                                        value={slide.url}
                                        busy={busyFor(index, 'url')}
                                        placeholder="YouTube·Vimeo 주소 또는 직접 영상 주소"
                                        onChange={(url) => heroSlides.update(index, { url })}
                                        onFile={(file) => pickMedia(index, file, 'url')}
                                    />
                                    <MediaInput
                                        kind="image"
                                        label="영상 표지 이미지 (선택)"
                                        hint="(직접 올린 동영상이 재생되기 전에 보이는 사진)"
                                        value={slide.poster}
                                        busy={busyFor(index, 'poster')}
                                        placeholder="/images/poster.webp 또는 https://..."
                                        onChange={(poster) => heroSlides.update(index, { poster })}
                                        onFile={(file) => pickMedia(index, file, 'poster')}
                                    />
                                </>
                            )}

                            {slide.type !== 'quote' && (
                                <Field label="대체 설명" hint="사진·영상을 볼 수 없는 방문자에게 전달" wide>
                                    <input
                                        value={slide.alt || ''}
                                        onChange={(event) => heroSlides.update(index, { alt: event.target.value })}
                                        placeholder="강의 중인 사회복지사와 참여자들의 모습"
                                    />
                                </Field>
                            )}
                        </div>

                        <div>
                            <span className="admin-preview-label">슬라이드 미리보기 · 가로 이미지 권장</span>
                            <SlidePreview slide={slide} />
                        </div>
                    </div>
                )}
            />
        </SectionShell>
    );
}
