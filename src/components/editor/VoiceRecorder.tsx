import { FieldDescription, FieldError, FieldTitle } from '@/components/ui/field';
import { useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import { FileTrigger } from 'react-aria-components';
import { AUDIO_TYPES, uploadSound, type EditorSound } from '../../lib/editor';
import { t } from '../../lib/i18n';
import { Icon } from '../Icon';
import { formatDuration, SoundCard, stopPreview } from './SoundCard';

/** A böngésző által támogatott első formátum; az m4a (mp4) iPaden is biztosan lejátszható. */
function recorderType(): string | undefined {
  return ['audio/mp4', 'audio/webm;codecs=opus', 'audio/webm'].find((type) => MediaRecorder.isTypeSupported(type));
}

/** Leíró hang (döntésnapló): felvétel mikrofonnal vagy feltöltés, visszajátszás, törlés. */
export function VoiceRecorder({
  sound,
  fieldName,
  userId,
  onChange,
}: {
  sound: EditorSound | null;
  fieldName: string;
  userId: string;
  onChange: (sound: EditorSound | null) => void;
}) {
  const [recording, setRecording] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();
  const recorder = useRef<MediaRecorder | null>(null);
  const timer = useRef(0);
  // A menüből indított feltöltés rejtett fájlválasztója (a menüpont nem lehet FileTrigger).
  const fileInput = useRef<HTMLInputElement>(null);

  useEffect(
    () => () => {
      window.clearInterval(timer.current);
      recorder.current?.stream.getTracks().forEach((track) => track.stop());
    },
    [],
  );

  const title = `${t('teacher.editor.voice.label')}: ${fieldName || t('teacher.editor.fields.untitled')}`;

  async function save(blob: Blob) {
    setBusy(true);
    try {
      onChange(await uploadSound(userId, blob, title));
    } catch {
      setError(t('teacher.editor.picker.errors.generic'));
    } finally {
      setBusy(false);
    }
  }

  async function start() {
    setError(undefined);
    stopPreview();
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const type = recorderType();
      const rec = new MediaRecorder(stream, type ? { mimeType: type } : undefined);
      const chunks: Blob[] = [];
      rec.ondataavailable = (e) => chunks.push(e.data);
      rec.onstop = () => {
        stream.getTracks().forEach((track) => track.stop());
        void save(new Blob(chunks, { type: rec.mimeType }));
      };
      rec.start();
      recorder.current = rec;
      const began = Date.now();
      setElapsed(0);
      timer.current = window.setInterval(() => setElapsed(Date.now() - began), 250);
      setRecording(true);
    } catch {
      setError(t('teacher.editor.voice.micError'));
    }
  }

  function stop() {
    window.clearInterval(timer.current);
    recorder.current?.stop();
    recorder.current = null;
    setRecording(false);
  }

  const actions = (
    <>
      {recording ? (
        <Button onPress={stop}>
          <Icon name="stop" data-icon="inline-start" />
          {t('teacher.editor.voice.stop')}
        </Button>
      ) : (
        <Button variant="outline" onPress={() => void start()} isDisabled={busy}>
          {busy ? <Spinner data-icon="inline-start" /> : <Icon name="mic" data-icon="inline-start" />}
          {sound ? t('teacher.editor.voice.rerecord') : t('teacher.editor.voice.record')}
        </Button>
      )}
      {!recording && (
        <FileTrigger acceptedFileTypes={AUDIO_TYPES} onSelect={(files) => files?.[0] && void save(files[0])}>
          <Button variant="outline">
            <Icon name="upload" data-icon="inline-start" />
            {t('teacher.editor.voice.upload')}
          </Button>
        </FileTrigger>
      )}
    </>
  );

  return (
    <div className="flex flex-col gap-related" role="group" aria-labelledby="voice-title">
      {/* Cím és segédszöveg együtt, előbb a teendő; alatta ugyanaz a hangkártya, mint a hangoknál, a műveletek a kártyán. */}
      <div className="flex flex-col gap-tight">
        <FieldTitle id="voice-title">{t('teacher.editor.voice.title')}</FieldTitle>
        <FieldDescription>{t('teacher.editor.voice.help')}</FieldDescription>
      </div>
      {/* Ha már van leíró hang: a kártya „…” menüjében az új felvétel, a feltöltés és az eltávolítás. Különben két látható gomb. */}
      {sound && !recording ? (
        <SoundCard
          sound={sound}
          menu={[
            { id: 'record', label: t('teacher.editor.voice.rerecord'), icon: 'mic', onAction: () => void start() },
            { id: 'upload', label: t('teacher.editor.voice.upload'), icon: 'upload', onAction: () => fileInput.current?.click() },
            { id: 'remove', label: t('teacher.editor.background.remove'), icon: 'trash', destructive: true, onAction: () => onChange(null) },
          ]}
        />
      ) : (
        <div className="flex flex-wrap gap-tight">{actions}</div>
      )}
      <input
        ref={fileInput}
        type="file"
        accept={AUDIO_TYPES.join(',')}
        hidden
        onChange={(e) => {
          const f = e.currentTarget.files?.[0];
          e.currentTarget.value = '';
          if (f) void save(f);
        }}
      />
      <p className="flex items-center gap-tight text-sm font-semibold empty:hidden" role="status">
        {recording && (
          <>
            <span className="size-4 rounded-full bg-destructive" aria-hidden="true" />
            {t('teacher.editor.voice.recording', { time: formatDuration(elapsed) })}
          </>
        )}
      </p>
      {error && <FieldError>{error}</FieldError>}
    </div>
  );
}
