#include "twin.h"
#define OUT(n) __attribute__((export_name(#n)))
uint32_t twin_light[TWIN_COUNT + 1]; uint8_t twin_flash[TWIN_FLASH];
static float out[2 * 128]; static uint16_t px[TWIN_W * TWIN_H + 1];
__attribute__((weak)) void twin_picture(uint16_t *p) { (void)p; }
__attribute__((weak)) void twin_midi(int a, int b, int c) { (void)a; (void)b; (void)c; }
OUT(t_start) void t_start(void) { twin_start(); }
OUT(t_control) void t_control(int w, int v) { twin_control(w, v); }
OUT(t_midi) void t_midi(int a, int b, int c) { twin_midi(a, b, c); }
OUT(t_sound) float *t_sound(int n) { twin_sound(out, n); return out; }
OUT(t_picture) uint16_t *t_picture(void) { twin_picture(px); return px; }
OUT(t_px) uint16_t *t_px(void) { return px; }
OUT(t_light) uint32_t *t_light(void) { return twin_light; }
OUT(t_flash) uint8_t *t_flash(void) { return twin_flash; }
