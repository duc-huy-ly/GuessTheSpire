import { TestBed } from '@angular/core/testing';
import { computeCropWindow } from '../../core/engine';
import { CroppedArtViewer } from './cropped-art-viewer';

describe('CroppedArtViewer', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CroppedArtViewer],
    }).compileComponents();
  });

  it('uses non-spoiler alt text and zoom transform while playing', async () => {
    const fixture = TestBed.createComponent(CroppedArtViewer);
    fixture.componentRef.setInput('imagePath', 'assets/cards/portrait/bash.webp');
    fixture.componentRef.setInput('cropWindow', computeCropWindow({ cx: 0.5, cy: 0.5 }, 4));
    fixture.componentRef.setInput('revealed', false);
    fixture.componentRef.setInput('revealedCardName', null);
    fixture.componentRef.setInput('attemptCount', 0);
    await fixture.whenStable();

    const img = fixture.nativeElement.querySelector('img') as HTMLImageElement;
    expect(img.alt).toBe('Cropped Slay the Spire 2 card artwork to guess');
    expect(img.alt.toLowerCase()).not.toContain('bash');
    expect(img.style.transform).toContain('scale(4)');
    expect(fixture.nativeElement.textContent).toContain('Zoom 4.0×');
  });

  it('reveals card name alt text and full artwork label after round ends', async () => {
    const fixture = TestBed.createComponent(CroppedArtViewer);
    fixture.componentRef.setInput('imagePath', 'assets/cards/portrait/bash.webp');
    fixture.componentRef.setInput('cropWindow', computeCropWindow({ cx: 0.5, cy: 0.5 }, 1));
    fixture.componentRef.setInput('revealed', true);
    fixture.componentRef.setInput('won', true);
    fixture.componentRef.setInput('revealedCardName', 'Bash');
    fixture.componentRef.setInput('attemptCount', 2);
    await fixture.whenStable();

    const img = fixture.nativeElement.querySelector('img') as HTMLImageElement;
    expect(img.alt).toBe('Full portrait artwork for Bash');
    expect(img.style.transform).toContain('scale(1)');
    expect(fixture.nativeElement.textContent).toContain('Full artwork revealed');
  });
});
