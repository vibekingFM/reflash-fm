/* A twin of any synth: your own code, unchanged, behind a drawing of the real front panel. fm1.mjs plays it like the real one.
 *
 * twin.json says what the machine looks like and which files belong to it; its controls become numbers here: "cutoff" is TWIN_CUTOFF.
 * You write a thin layer between your engine and these five functions, and a second one, just as thin, for the real device.
 *
 *   void twin_start(void)                        switched on. twin_flash still holds what was saved
 *   void twin_control(int which, int value)      key, pad: 1 to 127 how hard, 0 let go. button: 1, 0. dial (endless): clicks. knob, fader: 0 to 1023
 *   void twin_sound(float *lr, int frames)       left, right, left, right ... from -1 to 1, at TWIN_RATE
 *   void twin_picture(uint16_t *px)              TWIN_W x TWIN_H, 16 bits (RGB565). Only if it has a screen
 *   void twin_midi(int a, int b, int c)          if you want it
 *
 * Lights: twin_light[TWIN_PLAY] = 0xRRGGBB. Saving: write into twin_flash. */
#ifndef TWIN_H_
#define TWIN_H_
#include <stdint.h>
#include "twin_panel.h"                 /* written from twin.json */
#ifdef __cplusplus
extern "C" {
#endif
void twin_start(void); void twin_control(int which, int value); void twin_sound(float *lr, int frames); void twin_picture(uint16_t *px); void twin_midi(int a, int b, int c);
extern uint32_t twin_light[TWIN_COUNT + 1];
extern uint8_t twin_flash[TWIN_FLASH];
#ifdef __cplusplus
}
#endif
#endif
