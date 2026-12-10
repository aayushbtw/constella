import * as stylex from "@stylexjs/stylex";
import { useEffect, useState } from "react";

import { Button } from "@/components/primitives/button";
import { Meter, MeterLabel, MeterValue } from "@/components/primitives/meter";
import {
  Progress,
  ProgressLabel,
  ProgressValue,
} from "@/components/primitives/progress";
import { Text } from "@/components/typography/text";
import { space } from "@/lib/constella/tokens.stylex";
import { DemoRow } from "~/components/demos/frame";

const styles = stylex.create({
  stage: { width: "100%" },
  column: {
    display: "flex",
    flexDirection: "column",
    gap: space.lg,
    maxWidth: "100%",
    width: 320,
  },
  note: {
    marginInlineStart: "auto",
  },
});

function ProgressDemo() {
  const [value, setValue] = useState(13);
  useEffect(() => {
    const timer = setTimeout(() => {
      setValue(66);
    }, 500);

    return () => {
      clearTimeout(timer);
    };
  }, []);

  return (
    <DemoRow sx={styles.stage}>
      <div {...stylex.props(styles.column)}>
        <Progress aria-label="Upload" value={value} />
      </div>
    </DemoRow>
  );
}

function ProgressLabelDemo() {
  return (
    <DemoRow sx={styles.stage}>
      <div {...stylex.props(styles.column)}>
        <Progress value={56}>
          <ProgressLabel>Upload progress</ProgressLabel>
          <ProgressValue />
        </Progress>
      </div>
    </DemoRow>
  );
}

function MeterDemo() {
  return (
    <DemoRow sx={styles.stage}>
      <div {...stylex.props(styles.column)}>
        <Meter value={24}>
          <MeterLabel>Storage</MeterLabel>
          <MeterValue />
        </Meter>
        <Meter value={68}>
          <MeterLabel>Messages this month</MeterLabel>
          <MeterValue />
        </Meter>
      </div>
    </DemoRow>
  );
}

function MeterColorDemo() {
  return (
    <DemoRow sx={styles.stage}>
      <div {...stylex.props(styles.column)}>
        <Meter color="success" value={100}>
          <MeterLabel>Battery</MeterLabel>
          <MeterValue />
        </Meter>
        <Meter color="warning" value={82}>
          <MeterLabel>Memory</MeterLabel>
          <MeterValue />
        </Meter>
        <Meter color="danger" value={100}>
          <MeterLabel>Storage</MeterLabel>
          <MeterValue />
        </Meter>
      </div>
    </DemoRow>
  );
}

function MeterVariantDemo() {
  return (
    <DemoRow sx={styles.stage}>
      <div {...stylex.props(styles.column)}>
        <Meter format={(seats) => `${seats} of 10`} max={10} value={7}>
          <MeterLabel>Seats</MeterLabel>
          <MeterValue />
        </Meter>
        <Meter
          format={(seats) => `${seats} of 10`}
          max={10}
          value={7}
          variant="ring"
        >
          <MeterLabel>Seats</MeterLabel>
          <MeterValue />
        </Meter>
        <Meter
          color="danger"
          format={() => "10 of 10 · full"}
          max={10}
          value={10}
          variant="ring"
        >
          <MeterLabel>Seats</MeterLabel>
          <MeterValue />
        </Meter>
        <Meter format={() => "None yet"} max={10} value={0} variant="ring">
          <MeterLabel>Guests</MeterLabel>
          <MeterValue />
        </Meter>
      </div>
    </DemoRow>
  );
}

interface Upload {
  name: string;
  size: number;
  speed: number;
}

const uploads: Upload[] = [
  { name: "brand-guidelines.pdf", size: 8.4, speed: 0.9 },
  { name: "q3-report.xlsx", size: 2.1, speed: 0.6 },
  { name: "launch-video.mp4", size: 96, speed: 7 },
];

const megabytes = (value: number) => `${value.toFixed(1)} MB`;

function Uploads() {
  const [progress, setProgress] = useState(() => uploads.map(() => 0));

  const uploading = uploads.some(
    (upload, index) => (progress[index] ?? 0) < upload.size
  );

  useEffect(() => {
    const timer = uploading
      ? setInterval(() => {
          setProgress((all) =>
            all.map((value, index) => {
              const upload = uploads[index];

              return upload === undefined
                ? value
                : Math.min(upload.size, value + upload.speed);
            })
          );
        }, 200)
      : undefined;

    return () => {
      clearInterval(timer);
    };
  }, [uploading]);

  return uploads.map((upload, index) => {
    const value = progress[index] ?? 0;

    return (
      <Progress
        format={(sent) =>
          sent >= upload.size
            ? "Done"
            : `${megabytes(sent)} of ${megabytes(upload.size)}`
        }
        key={upload.name}
        max={upload.size}
        value={value}
      >
        <ProgressLabel>{upload.name}</ProgressLabel>
        <ProgressValue />
      </Progress>
    );
  });
}

function ProgressValueDemo() {
  const [run, setRun] = useState(0);

  return (
    <DemoRow
      sx={styles.stage}
      controls={
        <div>
          <Button
            onClick={() => {
              setRun(run + 1);
            }}
            size="sm"
            variant="outline"
          >
            Upload again
          </Button>
        </div>
      }
    >
      <div {...stylex.props(styles.column)}>
        <Uploads key={run} />
      </div>
    </DemoRow>
  );
}

function ProgressIndeterminateDemo() {
  return (
    <DemoRow sx={styles.stage}>
      <div {...stylex.props(styles.column)}>
        <Progress value={null}>
          <ProgressLabel>Preparing export</ProgressLabel>
          <Text color="secondary" render={<span />} size="sm" sx={styles.note}>
            Counting files…
          </Text>
        </Progress>
      </div>
    </DemoRow>
  );
}

const gigabytes = new Intl.NumberFormat("en-US", {
  maximumFractionDigits: 1,
  style: "unit",
  unit: "gigabyte",
});

function MeterValueDemo() {
  return (
    <DemoRow sx={styles.stage}>
      <div {...stylex.props(styles.column)}>
        <Meter
          format={(used) =>
            `${gigabytes.format(used)} of ${gigabytes.format(5)}`
          }
          max={5}
          value={3.2}
        >
          <MeterLabel>Storage</MeterLabel>
          <MeterValue />
        </Meter>
        <Meter
          format={(sent) => `${sent.toLocaleString("en-US")} of 2,000`}
          max={2000}
          value={1240}
        >
          <MeterLabel>Messages this month</MeterLabel>
          <MeterValue />
        </Meter>
        <Meter format={() => "10 of 10 · full"} max={10} value={10}>
          <MeterLabel>Seats</MeterLabel>
          <MeterValue />
        </Meter>
      </div>
    </DemoRow>
  );
}

export {
  MeterDemo,
  MeterColorDemo,
  MeterValueDemo,
  MeterVariantDemo,
  ProgressDemo,
  ProgressIndeterminateDemo,
  ProgressLabelDemo,
  ProgressValueDemo,
};
