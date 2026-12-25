import common from "./common.json";
import errorPages from "./errorPages.json";
import navigation from "./navigation.json";

const messages = { common, errorPages, navigation };

export type Messages = typeof messages;

export default messages;
