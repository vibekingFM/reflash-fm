/* The smallest thing that plays: eight pads, a filter knob, a screen, lights. Replace it with a thin layer over your own engine. */
#include <math.h>
#include <string.h>
#include "twin.h"
static const int scale[8] = { 0, 3, 5, 7, 10, 12, 15, 17 };
static float phase[8], loud[8], low[2], cutoff = 0.7f; static int down[8], shape;
void twin_start(void) { memset(loud, 0, sizeof loud); shape = twin_flash[0] & 1; }
void twin_control(int w, int v) {
    if (w >= TWIN_PAD1 && w <= TWIN_PAD8) { int k = w - TWIN_PAD1; down[k] = v; if (v) loud[k] = v / 127.f; twin_light[w] = v ? 0xFFB040 : 0x302010; }
    else if (w == TWIN_CUTOFF) cutoff = v / 1023.f;
    else if (w == TWIN_SOUND) { shape = (shape + v) & 1; twin_flash[0] = (uint8_t)shape; }
}
void twin_sound(float *lr, int n) {
    for (int i = 0; i < n; i++) {
        float s = 0; for (int k = 0; k < 8; k++) if (loud[k] > 0.0001f) {
            phase[k] += 220.f * powf(2.f, scale[k] / 12.f) / TWIN_RATE; if (phase[k] >= 1) phase[k] -= 1;
            s += (shape ? sinf(6.2831853f * phase[k]) : 2 * phase[k] - 1) * loud[k]; loud[k] *= down[k] ? 0.99998f : 0.9997f; }
        float f = 0.01f + 0.5f * cutoff * cutoff; low[0] += f * (s * 0.16f - low[0]); low[1] += f * (low[0] - low[1]); lr[2 * i] = lr[2 * i + 1] = low[1];
    }
}
void twin_picture(uint16_t *px) {
    memset(px, 0, TWIN_W * TWIN_H * 2);
    for (int k = 0; k < 8; k++) { int h = (int)(loud[k] * 60); for (int y = 63 - h; y < 64; y++) for (int x = 0; x < 12; x++) px[y * TWIN_W + 2 + k * 16 + x] = 0xFFFF; }
}
