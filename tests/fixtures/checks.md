# Chemistry checks

An introduction that the page does not show.

## Methods and basis sets

### A1. Default method
- Priority: yes
- Now: r2SCAN-3c (def2-mTZVPP), CPU only
- Check: Is r2SCAN-3c a sensible default?
- Source: Grimme et al., J. Chem. Phys. 2021, 154, 064103
- Set in: `core/defaults.py`
- Checked by: nobody yet

Every job that keeps the default uses this method. See [the evidence](evidence/run.md).

- Update 2026-12-01: GPU support is merged upstream.

### A2. Default basis set
- Now: def2-TZVP
- Check: Is def2-TZVP a sensible default basis?
- Source: Spec section 4
- Set in: `core/methods.py`
- Checked by: A. Chemist, Example University (issue #12); B. Chemist

The notes read:

- r2SCAN-3c: "fast <and> cheap"
  and accurate.
- HF: no correlation.

## Numerical settings

### B1. DFT grid
- Priority: yes
- Now: Level 5
- Check: Is grid level 5 fine enough?
- Source: PySCF documentation
- Set in: `runner/engine.py`
- Checked by: nobody yet

## Notes

Paths are under `src/`.
