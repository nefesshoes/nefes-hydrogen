import { createSchema, type HydrogenComponentProps } from "@weaverse/hydrogen";
import type { VariantProps } from "class-variance-authority";
import { cva } from "class-variance-authority";
import { Section, type SectionProps, layoutInputs } from "~/components/section";
import { useEffect, useRef } from "react";

const variants = cva("w-full", {
  variants: {
    width: {
      full: "",
      stretch: "container-stretch",
      fixed: "container",
    },
  },
  defaultVariants: {
    width: "fixed",
  },
});

export interface CustomCodeProps 
  extends VariantProps<typeof variants>, 
         HydrogenComponentProps {
  customCode: string;
  codeType: "html" | "script" | "both";
  enableSafeMode: boolean;
}

export function CustomCode(props: CustomCodeProps & SectionProps) {
  const { 
    customCode = "", 
    codeType = "html",
    enableSafeMode = true,
    width,
    ...rest 
  } = props;
  
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!customCode || !containerRef.current) return;

    // Script injection için
    if (codeType === "script" || codeType === "both") {
      const scriptContainer = document.createElement("div");
      scriptContainer.innerHTML = customCode;
      
      const scripts = scriptContainer.querySelectorAll("script");
      scripts.forEach((oldScript) => {
        const newScript = document.createElement("script");
        Array.from(oldScript.attributes).forEach((attr) => {
          newScript.setAttribute(attr.name, attr.value);
        });
        newScript.textContent = oldScript.textContent;
        
        if (containerRef.current) {
          containerRef.current.appendChild(newScript);
        }
      });
    }

    // Cleanup
    return () => {
      if (containerRef.current) {
        containerRef.current.innerHTML = "";
      }
    };
  }, [customCode, codeType]);

  // HTML rendering için
  const renderHTML = () => {
    if (codeType === "html" || codeType === "both") {
      return (
        <div
          dangerouslySetInnerHTML={{ __html: customCode }}
          className="custom-html-content"
        />
      );
    }
    return null;
  };

  return (
    <Section {...rest} containerClassName={variants({ width })}>
      <div ref={containerRef} className="custom-code-wrapper">
        {renderHTML()}
      </div>
    </Section>
  );
}

export const schema = createSchema({
  type: "custom-code",
  title: "Custom Code",
  settings: [
    {
      group: "Layout",
      inputs: layoutInputs,
    },
    {
      group: "Custom Code",
      inputs: [
        {
          name: "codeType",
          type: "select",
          label: "Code Type",
          configs: {
            options: [
              { label: "HTML only", value: "html" },
              { label: "Script only", value: "script" },
              { label: "HTML + Script", value: "both" },
            ],
          },
          defaultValue: "html",
        },
        {
          name: "customCode",
          type: "textarea",
          label: "Custom Code",
          placeholder: "Paste your HTML, CSS, or JavaScript code here...",
          helpText: "Supports HTML, inline CSS, and JavaScript. Be careful with script tags.",
          defaultValue: "",
        },
        {
          name: "enableSafeMode",
          type: "switch",
          label: "Enable Safe Mode",
          helpText: "Prevents potentially harmful scripts. Disable only if you trust the code.",
          defaultValue: true,
        },
      ],
    },
  ],
  presets: {
    verticalPadding: "medium",
    width: "fixed",
    customCode: "<!-- Paste your app embed code here -->\n<div>Custom Code Section</div>",
  },
});

export default CustomCode;