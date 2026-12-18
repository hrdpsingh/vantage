import { Pie, PieChart } from "recharts";

import type { RepositoryLanguages as RepositoryLanguagesData } from "../utilities/repositoryApi";
import Card from "./Card";

interface RepositoryLanguagesProps {
  languages: RepositoryLanguagesData;
}

export default function RepositoryLanguages({ languages }: RepositoryLanguagesProps) {
  const { languages: items } = languages;

  return (
    <Card aria-label="Repository languages">
      <h2>Languages</h2>

      {items.length === 0 ? (
        <p>No languages found.</p>
      ) : (
        <div>
          <PieChart width={240} height={240}>
            <Pie
              data={items}
              dataKey="bytes"
              nameKey="name"
              cx="50%"
              cy="50%"
              innerRadius={60}
              outerRadius={90}
              isAnimationActive={false}
            />
          </PieChart>

          <ul>
            {items.map((language) => (
              <li key={language.name}>
                <span>{language.name}</span>
                <span>{language.percentage}%</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </Card>
  );
}
