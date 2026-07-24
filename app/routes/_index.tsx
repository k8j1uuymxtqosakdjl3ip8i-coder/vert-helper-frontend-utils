import { redirect } from "@remix-run/node";
import routes from "~/common/routes";

export function loader() {
  return redirect(routes.ecosystems);
}
