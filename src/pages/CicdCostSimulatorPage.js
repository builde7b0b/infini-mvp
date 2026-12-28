import React, { useState } from 'react';
import { Box, Button, Container, Paper, Slider, TextField, Typography } from '@mui/material';
import {
  CICD_DEFAULTS,
  CICD_FIELDS,
  clampField,
  computeCicdCost,
  formatMinutes,
  formatUSD,
} from '../utils/cicdCost';

const BLUE = '#050DEB';
const PURPLE = '#8906E6';
const DARK = '#100D28';
const BOOKING_URL = 'https://calendly.com/eugenese/let-s-talk-solutions';

const INPUTS = [
  { key: 'pushes', label: 'Daily pushes across repositories' },
  { key: 'jobs', label: 'Jobs triggered per push' },
  { key: 'minutes', label: 'Average minutes per job', unit: 'min' },
  { key: 'rate', label: 'Assumed cost per runner minute ($)' },
];

const toText = (values) =>
  Object.fromEntries(Object.entries(values).map(([k, v]) => [k, String(v)]));

function SimulatorInput({ fieldKey, label, unit, text, value, onSlide, onType, onCommit }) {
  const field = CICD_FIELDS[fieldKey];
  const labelId = `cicd-${fieldKey}-label`;
  const inputId = `cicd-${fieldKey}-input`;
  return (
    <Box sx={{ mb: 3 }}>
      <Typography id={labelId} component="label" htmlFor={inputId} sx={{ display: 'block', color: DARK, mb: 1 }}>
        {label}
      </Typography>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
        <Slider
          aria-labelledby={labelId}
          value={value}
          min={field.min}
          max={field.max}
          step={field.step}
          onChange={(_, v) => onSlide(fieldKey, v)}
          sx={{ flex: 1, color: PURPLE }}
        />
        <TextField
          id={inputId}
          type="number"
          size="small"
          value={text}
          onChange={(e) => onType(fieldKey, e.target.value)}
          onBlur={() => onCommit(fieldKey)}
          inputProps={{ min: field.min, max: field.max, step: field.step, inputMode: 'decimal' }}
          InputProps={{
            endAdornment: unit ? (
              <Typography component="span" sx={{ color: '#555', ml: 0.5, fontWeight: 'normal' }}>
                {unit}
              </Typography>
            ) : null,
          }}
          sx={{ width: unit ? 120 : 110, flexShrink: 0 }}
        />
      </Box>
    </Box>
  );
}

function Stat({ label, value, large }) {
  return (
    <Box sx={{ py: large ? 2 : 1.5, borderTop: large ? '1px solid rgba(255,255,255,0.25)' : 'none' }}>
      <Typography sx={{ color: 'rgba(255,255,255,0.85)', fontSize: '0.95rem' }}>{label}</Typography>
      <Typography
        component="p"
        sx={{
          color: 'white',
          fontSize: large ? { xs: '2.5rem', sm: '3.25rem' } : '1.75rem',
          lineHeight: 1.15,
          wordBreak: 'break-word',
        }}
      >
        {value}
      </Typography>
    </Box>
  );
}

const CicdCostSimulatorPage = () => {
  const [text, setText] = useState(() => toText(CICD_DEFAULTS));

  const values = Object.fromEntries(
    Object.keys(CICD_FIELDS).map((k) => [k, clampField(k, text[k])])
  );
  const { dailyMinutes, dailyCost, monthlyCost } = computeCicdCost(values);

  const onSlide = (key, v) => setText((t) => ({ ...t, [key]: String(v) }));
  const onType = (key, raw) => setText((t) => ({ ...t, [key]: raw }));
  const onCommit = (key) => setText((t) => ({ ...t, [key]: String(clampField(key, t[key])) }));
  const reset = () => setText(toText(CICD_DEFAULTS));

  return (
    <Container maxWidth="md" sx={{ py: { xs: 4, md: 6 }, px: { xs: 2, sm: 3 } }}>
      <Typography
        component="p"
        sx={{ color: BLUE, textTransform: 'uppercase', letterSpacing: '0.12em', fontSize: '0.85rem', mb: 1 }}
      >
        CI/CD cost simulator
      </Typography>
      <Typography
        variant="h3"
        component="h1"
        sx={{ fontFamily: 'CustomFont, Arial', color: DARK, fontSize: { xs: '2rem', sm: '2.75rem' }, mb: 2 }}
      >
        How small operations become massive bills
      </Typography>
      <Typography sx={{ color: '#333', fontWeight: 'normal', mb: 4 }}>
        Illustrative usage model, assuming every push triggers every job and all minutes are billable.
      </Typography>

      <Box sx={{ display: 'grid', gap: 3, gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' } }}>
        <Paper component="section" aria-label="Simulator inputs" elevation={2} sx={{ p: { xs: 2, sm: 3 } }}>
          {INPUTS.map((input) => (
            <SimulatorInput
              key={input.key}
              fieldKey={input.key}
              label={input.label}
              unit={input.unit}
              text={text[input.key]}
              value={values[input.key]}
              onSlide={onSlide}
              onType={onType}
              onCommit={onCommit}
            />
          ))}
          <Button
            variant="outlined"
            onClick={reset}
            sx={{ color: BLUE, borderColor: BLUE, '&:hover': { borderColor: PURPLE, color: PURPLE } }}
          >
            Reset simulator
          </Button>
        </Paper>

        <Paper
          component="section"
          aria-label="Simulator results"
          elevation={2}
          sx={{ p: { xs: 2, sm: 3 }, backgroundColor: DARK }}
        >
          <Box aria-live="polite" aria-atomic="true">
            <Stat label="Daily runner minutes" value={formatMinutes(dailyMinutes)} />
            <Stat label="Daily cost" value={formatUSD(dailyCost)} />
            <Stat label="Projected 30-day expenditure" value={formatUSD(monthlyCost)} large />
          </Box>
          <Typography sx={{ color: 'rgba(255,255,255,0.85)', fontSize: '0.875rem', fontWeight: 'normal' }}>
            Excludes storage, deployments, paid APIs and other infrastructure costs.
          </Typography>
        </Paper>
      </Box>

      <Typography sx={{ color: '#555', fontSize: '0.875rem', fontWeight: 'normal', mt: 2 }}>
        The rate above is illustrative, not a quote of GitHub's current pricing.
      </Typography>

      <Paper
        component="section"
        aria-label="Talk to infiniMVP"
        elevation={0}
        sx={{ mt: 5, p: { xs: 3, sm: 4 }, textAlign: 'center', backgroundColor: PURPLE, color: 'white' }}
      >
        <Typography variant="h5" component="h2" sx={{ mb: 1 }}>
          Want us to cut your CI bill?
        </Typography>
        <Typography sx={{ fontWeight: 'normal', mb: 3 }}>
          We trim redundant jobs, cache what repeats and right-size runners. Talk to infiniMVP.
        </Typography>
        <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center', flexWrap: 'wrap' }}>
          <Button
            variant="contained"
            size="large"
            href={BOOKING_URL}
            sx={{ backgroundColor: BLUE, color: 'white', '&:hover': { backgroundColor: '#C484F1' } }}
          >
            Book a Call
          </Button>
          <Button
            variant="outlined"
            size="large"
            href="/#contact"
            sx={{ color: 'white', borderColor: 'white', '&:hover': { borderColor: 'white', backgroundColor: 'rgba(255,255,255,0.12)' } }}
          >
            Contact us
          </Button>
        </Box>
      </Paper>
    </Container>
  );
};

export default CicdCostSimulatorPage;
