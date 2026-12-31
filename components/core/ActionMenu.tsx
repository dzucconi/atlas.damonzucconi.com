import {
  Button,
  Icon,
  Menu,
  MenuContent,
  MenuItem,
  MenuTrigger,
  Truncate,
} from "@auspices/iris";

type Action = { label: string; href: string };

export function ActionMenu({
  title,
  actions,
}: {
  title: string;
  actions: Action[];
}) {
  return (
    <Menu>
      <MenuTrigger asChild>
        <Button className="menu-trigger">
          <Truncate title={title}>{title}</Truncate>
          <Icon name="down" />
        </Button>
      </MenuTrigger>
      <MenuContent align="center">
        {actions.map(({ label, href }) => (
          <MenuItem key={label} asChild>
            <a href={href} target="_blank" rel="noreferrer">
              {label}
            </a>
          </MenuItem>
        ))}
      </MenuContent>
    </Menu>
  );
}
